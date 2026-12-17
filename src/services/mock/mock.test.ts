import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import api from '../api/client';
import { getCookie, deleteCookie } from '../api/cookie';
import * as auth from '../api/auth';
import { describeApiError, getApiStatus } from '../api/errors';
import { fetchUser, deleteAccount } from '../api/user';
import { createCharacter, fetchAnimes } from '../api/anime';
import * as memorials from '../api/memorial';
import * as applications from '../api/memorial/application';
import * as comments from '../api/memorial/comments';
import { LOCAL_DB_KEY } from '../localData';
import { subscribeLocalMail, type LocalMail } from '../mail/localMail';
import { readDb, updateDb } from './db';
import { compareContents } from './merge';

const EMAIL = 'Tester@Example.com';
const PASSWORD = 'correct-horse';

let mails: LocalMail[] = [];
let unsubscribe = () => {};

beforeEach(() => {
  localStorage.clear();
  ['access_token', 'refreshToken'].forEach(deleteCookie);
  mails = [];
  unsubscribe = subscribeLocalMail((mail) => mails.push(mail));
});
afterEach(() => { unsubscribe(); vi.useRealTimers(); });

const lastMailValue = () => mails[mails.length - 1]?.value ?? '';

async function signUp(userId = 'tester01', email = EMAIL) {
  await auth.sendEmailCode(email);
  await auth.verifyEmailCode(email, lastMailValue());
  await auth.register({ userId, email, name: '테스터', password: PASSWORD });
}
async function signIn(userId = 'tester01') {
  await auth.login({ userId, password: PASSWORD });
}
async function expectFailure(promise: Promise<unknown>, status: number, message: string) {
  const error: unknown = await promise.then(() => null, (e: unknown) => e);
  expect(getApiStatus(error)).toBe(status);
  expect(error).toMatchObject({ response: { data: { message } } });
}
const memorialWith = (pending: number) => {
  const db = readDb();
  const found = db.memorials.find((m) =>
    db.pullRequests.filter((p) => p.memorialId === m.memorialId && p.state === 'PENDING').length === pending);
  if (!found) throw new Error('견본 추모관 없음');
  return found;
};

describe('계정', () => {
  it('가입 → 로그인 → 내 정보 조회가 이어진다', async () => {
    await signUp();
    await signIn();
    expect(await fetchUser()).toMatchObject({ userId: 'tester01', name: '테스터', role: 'ADMIN' });
  });

  it('비밀번호·이메일·인증코드·토큰 원문을 저장소에 남기지 않는다', async () => {
    await auth.sendEmailCode(EMAIL);
    const code = lastMailValue();
    expect(localStorage.getItem(LOCAL_DB_KEY)).not.toContain(`"${code}"`);
    await auth.verifyEmailCode(EMAIL, code);
    await auth.register({ userId: 'tester01', email: EMAIL, name: '테스터', password: PASSWORD });
    await signIn();

    const stored = Object.values({ ...localStorage }).join('\n').toLowerCase();
    for (const secret of [PASSWORD, EMAIL, getCookie('access_token'), getCookie('refreshToken')]) {
      expect(secret).toBeTruthy();
      expect(stored).not.toContain(String(secret).toLowerCase());
    }
  });

  it('같은 비밀번호라도 사용자마다 해시가 다르다', async () => {
    await signUp('tester01', 'a@example.com');
    await signUp('tester02', 'b@example.com');
    const [a, b] = readDb().users.filter((u) => u.password).map((u) => u.password?.hash);
    expect(a).not.toBe(b);
  });

  it('첫 계정만 운영자가 된다', async () => {
    await signUp('tester01', 'a@example.com');
    await signUp('tester02', 'b@example.com');
    expect(readDb().users.filter((u) => u.password).map((u) => u.role)).toEqual(['ADMIN', 'USER']);
  });

  it('이메일 인증 없이는 가입할 수 없고, 중복 아이디·이메일을 거절한다', async () => {
    await expectFailure(auth.register({ userId: 'tester01', email: EMAIL, name: 'a', password: PASSWORD }), 404, 'Email validation not found');
    await signUp();
    await expectFailure(auth.sendEmailCode(EMAIL.toLowerCase()), 400, 'User email already exists');
    await auth.sendEmailCode('other@example.com');
    await auth.verifyEmailCode('other@example.com', lastMailValue());
    await expectFailure(
      auth.register({ userId: 'tester01', email: 'other@example.com', name: 'a', password: PASSWORD }), 400, 'User Id already exists',
    );
  });

  it('인증코드는 5번 틀리거나 5분이 지나면 쓸 수 없다', async () => {
    await auth.sendEmailCode(EMAIL);
    const code = lastMailValue();
    for (let i = 0; i < 5; i++) await expectFailure(auth.verifyEmailCode(EMAIL, 'zzzzz'), 400, 'Email verification failed');
    await expectFailure(auth.verifyEmailCode(EMAIL, code), 400, 'Email verification failed');

    await auth.sendEmailCode(EMAIL);
    const fresh = lastMailValue();
    vi.useFakeTimers({ now: Date.now() + 6 * 60 * 1000, toFake: ['Date'] });
    await expectFailure(auth.verifyEmailCode(EMAIL, fresh), 404, 'Email validation not found');
  });

  it('틀린 비밀번호와 견본 사용자의 로그인을 막는다', async () => {
    await signUp();
    await expectFailure(auth.login({ userId: 'tester01', password: 'wrong-password' }), 400, 'Password validation failed');
    await expectFailure(auth.login({ userId: 'starlit_mj', password: PASSWORD }), 400, 'Password validation failed');
    await expectFailure(auth.login({ userId: 'nobody00', password: PASSWORD }), 404, 'User not found');
  });

  it('access token이 만료되면 동시에 보낸 요청도 한 번의 재발급으로 이어진다', async () => {
    await signUp();
    await signIn();
    const before = getCookie('access_token');
    vi.useFakeTimers({ now: Date.now() + 2 * 60 * 60 * 1000, toFake: ['Date'] });
    const users = await Promise.all([fetchUser(), fetchUser(), fetchUser()]);
    expect(users.map((u) => u.userId)).toEqual(['tester01', 'tester01', 'tester01']);
    expect(getCookie('access_token')).not.toBe(before);
    expect(readDb().sessions).toHaveLength(1);
  });

  it('로그아웃한 토큰은 더 이상 쓸 수 없다', async () => {
    await signUp();
    await signIn();
    const token = getCookie('access_token');
    await auth.logout();
    expect(getCookie('access_token')).toBeNull();
    await expectFailure(api.get('/users/profile', { headers: { Authorization: `Bearer ${token}` } }), 401, 'Authentication Failed');
  });

  it('비밀번호를 재설정하면 새 비밀번호로만 로그인되고 기존 세션이 끊긴다', async () => {
    await signUp();
    await signIn();
    await expectFailure(auth.resetPassword(EMAIL, 'brand-new-pass'), 404, 'Random string key not found');
    await expectFailure(auth.sendPasswordCode('tester99', EMAIL), 404, 'User not found');
    await auth.sendPasswordCode('tester01', EMAIL);
    await auth.verifyPasswordCode(lastMailValue());
    await auth.resetPassword(EMAIL, 'brand-new-pass');
    expect(readDb().sessions).toHaveLength(0);
    await expectFailure(auth.login({ userId: 'tester01', password: PASSWORD }), 400, 'Password validation failed');
    await auth.login({ userId: 'tester01', password: 'brand-new-pass' });
  });

  it('아이디를 메일로 안내하고, 탈퇴하면 계정이 사라진다', async () => {
    await signUp();
    await auth.sendUserId(EMAIL);
    expect(lastMailValue()).toBe('tester01');
    await signIn();
    await deleteAccount('tester01');
    expect(readDb().users.some((u) => u.userId === 'tester01')).toBe(false);
  });
});

describe('절', () => {
  it('24시간에 한 번만 할 수 있고, 상위 3명에 들면 상주가 된다', async () => {
    await signUp();
    await signIn();
    const { memorialId } = memorialWith(2);
    const before = (await memorials.countBowsByMemorialId(memorialId)).data;
    expect((await memorials.fetchMyChiefMemorials()).data).not.toContain(memorialId);

    await memorials.memorialBow(memorialId);
    expect((await memorials.countBowsByMemorialId(memorialId)).data).toBe(before + 1);
    expect((await memorials.fetchMyChiefMemorials()).data).toContain(memorialId);
    expect((await memorials.getBowStatus({ userId: 'tester01', memorialId })).data.canBow).toBe(false);

    const error: unknown = await memorials.memorialBow(memorialId).catch((e: unknown) => e);
    expect(describeApiError(error, '')).toBe('절은 24시간마다 한 번 할 수 있습니다.');
    expect(error).toMatchObject({ response: { status: 403, data: { remainTime: expect.stringMatching(/^2[34]:\d\d:\d\d$/) } } });
  });

  it('손님은 절할 수 없다', async () => {
    await expectFailure(memorials.memorialBow(memorialWith(2).memorialId), 401, 'Authentication Failed');
  });
});

describe('수정 요청', () => {
  const pendingOf = async (memorialId: number) => {
    const { data }: { data: memorials.MemorialPullRequestData[] } = await memorials.fetchMemorialPullRequests(memorialId);
    const pending = data.filter((p) => p.state === 'PENDING').map((p) => p.memorialPullRequestId);
    const conflicts = await Promise.all(pending.map(async (id) => (await memorials.getPullRequestDiff(id)).data.hasConflicts));
    return {
      clean: pending[conflicts.indexOf(false)],
      conflicted: pending[conflicts.indexOf(true)],
    };
  };

  it('상주만 병합할 수 있고, 병합하면 본문과 기록이 바뀐다', async () => {
    await signUp();
    await signIn();
    const { memorialId } = memorialWith(2);
    const { clean } = await pendingOf(memorialId);
    await expectFailure(memorials.mergeMemorialPullRequest(clean), 403, 'Only memorial chiefs can merge commits');

    await memorials.memorialBow(memorialId);
    await memorials.mergeMemorialPullRequest(clean);
    const memorial = await memorials.fetchMemorial(memorialId);
    expect(memorial?.content).toContain('물 주는 일은 거르지 않았다');
    expect(memorial?.mergerId).toBe('tester01');
    expect(readDb().pullRequests.filter((p) => p.memorialId === memorialId && p.state === 'STORED')).toHaveLength(1);
    await expectFailure(memorials.mergeMemorialPullRequest(clean), 409, 'Memorial Pull Request Already Approved');
  });

  it('충돌이 있으면 바로 병합되지 않고, 해결한 내용이 반영된다', async () => {
    await signUp();
    await signIn();
    const { memorialId } = memorialWith(2);
    await memorials.memorialBow(memorialId);
    const { conflicted } = await pendingOf(memorialId);
    await expectFailure(memorials.mergeMemorialPullRequest(conflicted), 409, 'Memorial merge conflict detected');
    await memorials.resolveMemorialPullRequest({ memorialPullRequestId: conflicted, resolved: '합의한 본문' });
    expect((await memorials.fetchMemorial(memorialId))?.content).toBe('합의한 본문');
  });

  it('추가·삭제만 있으면 병합 가능, 문장을 바꾸면 충돌로 본다', () => {
    expect(compareContents('가나다', '가나다라')).toEqual({ mergeable: true, conflict: '가나다라' });
    const changed = compareContents('보리차를 좋아했다', '커피를 좋아했다');
    expect(changed.mergeable).toBe(false);
    expect(changed.conflict).toContain('>>>>>>>>>>>>>>>>>>>> changed');
  });
});

describe('추모관 신청', () => {
  const apply = async () => {
    const { data: [anime] } = await fetchAnimes({ size: 1 });
    const characterId = await createCharacter({
      animeId: anime.animeId, name: '새 인물', age: 20, saying: '안녕', deathReason: '병사(病死)',
      causeOfDeathDetails: '', deathOfDay: '2020-01-01', imageUrl: '/x.svg',
    });
    await applications.applyMemorial({ characterId, content: '본문' });
    return characterId;
  };

  it('운영자가 승인하면 신청자가 상주인 추모관이 생긴다', async () => {
    await signUp();
    await signIn();
    const characterId = await apply();
    await expectFailure(applications.applyMemorial({ characterId, content: '본문' }), 409, 'Already memorial application');

    const { data: mine } = await applications.fetchMyMemorialApplications();
    expect(mine.data).toHaveLength(1);
    await applications.approveMemorialApplication(mine.data[0].memorialApplicationId);

    const { data: found } = await memorials.fetchMemorials({ orderBy: 'recently-updated', page: 1, characters: [characterId] });
    expect(found.total).toBe(1);
    expect((await memorials.fetchMemorialChiefs(found.values[0].memorialId)).data).toEqual(['tester01']);
    await expectFailure(applications.deleteMemorialApplication(mine.data[0].memorialApplicationId), 403, 'Permission denied');
  });

  it('일반 사용자는 승인할 수 없고, 다른 사람의 신청을 고칠 수 없다', async () => {
    await signUp('tester01', 'a@example.com');
    await signUp('tester02', 'b@example.com');
    await signIn('tester02');
    const { data } = await applications.fetchMemorialApplications({ memorizingCode: 3 });
    const id = data.data[0].memorialApplicationId;
    await expectFailure(applications.approveMemorialApplication(id), 403, 'Admin permission required');
    await expectFailure(applications.updateMemorialApplication({ memorialApplicationId: id, content: 'x' }), 403, 'Permission denied');
  });

  it('신청을 취소하면 함께 만든 캐릭터도 정리된다', async () => {
    await signUp();
    await signIn();
    const characterId = await apply();
    const { data } = await applications.fetchMyMemorialApplications();
    await applications.deleteMemorialApplication(data.data[0].memorialApplicationId);
    expect(readDb().characters.some((c) => c.characterId === characterId)).toBe(false);
  });
});

describe('추모글', () => {
  it('답글·좋아요·수정·삭제가 되고, 남의 글은 지울 수 없다', async () => {
    await signUp();
    await signIn();
    const { memorialId } = readDb().memorials[0];
    await comments.writeComment({ memorialId, content: '첫 글' });
    const [written] = (await comments.fetchMemorialComments({ memorialId })).data;
    await comments.writeComment({ memorialId, content: '답글', parentCommentId: written.commentId });
    await comments.toggleCommentLike({ commentId: written.commentId, isLiked: false });
    await comments.updateComment({ commentId: written.commentId, content: '고친 글' });

    const [updated] = (await comments.fetchMemorialComments({ memorialId })).data;
    expect(updated).toMatchObject({ content: '고친 글', likes: 1, isLiked: true, children: [{ content: '답글' }] });

    const total = readDb().comments.length;
    await comments.deleteComment(written.commentId);
    expect(readDb().comments).toHaveLength(total - 2);
    const other = readDb().comments[0];
    await expectFailure(comments.deleteComment(other.commentId), 403, 'Permission denied');
    await expectFailure(comments.writeComment({ memorialId, content: '   ' }), 400, 'content is empty');
  });
});

describe('저장소', () => {
  it('처리 중 오류가 나면 일부만 저장되지 않는다', () => {
    const before = readDb();
    expect(() => updateDb((db) => { db.users = []; throw new Error('중단'); })).toThrow('중단');
    expect(readDb()).toEqual(before);
  });

  it('손상된 데이터는 견본으로 되돌린다', () => {
    localStorage.setItem(LOCAL_DB_KEY, '{깨진 JSON');
    expect(readDb().memorials.length).toBeGreaterThan(0);
  });

  it('저장 공간이 부족하면 507로 알린다', async () => {
    await signUp();
    await signIn();
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    const { memorialId } = readDb().memorials[0];
    await expectFailure(memorials.memorialBow(memorialId), 507, 'Local storage quota exceeded');
    setItem.mockRestore();
  });

  it('방문 기록은 같은 추모관을 한 번만 남기고 최근 순으로 준다', async () => {
    await signUp();
    await signIn();
    const [a, b] = readDb().memorials;
    for (const id of [a.memorialId, b.memorialId, a.memorialId]) await memorials.fetchMemorial(id);
    const { data } = await memorials.fetchMemorialTracing({ size: 5 });
    expect(data.data.map((t: { memorialId: number }) => t.memorialId)).toEqual([a.memorialId, b.memorialId]);
  });
});
