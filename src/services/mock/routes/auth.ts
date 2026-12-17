import { deliverLocalMail } from '../../mail/localMail';
import { deleteCookie, setCookie } from '../../api/cookie';
import { digest, keyedDigest, randomHex, verifyPassword } from '../crypto';
import { readDb, updateDb } from '../db';
import { ApiError, badRequest, notFound, unauthorized } from '../errors';
import { readRefreshToken, readString, route, type RouteResult } from '../http';
import type { LocalDb, SessionRecord } from '../types';

const ACCESS_TTL = 60 * 60 * 1000;
const REFRESH_DAYS = 7;
const CODE_TTL = 5 * 60 * 1000;
const CODE_LENGTH = 5;
const MAX_ATTEMPTS = 5;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function readEmail(body: unknown): string {
  const email = normalizeEmail(readString(body, 'email'));
  if (!isEmail(email)) throw badRequest('email is incorrect');
  return email;
}

/** 저장소에는 토큰의 해시만 남기고, 원문은 쿠키로만 돌려준다. */
function issueTokens(db: LocalDb, userId: string): RouteResult {
  const access = randomHex(32);
  const refresh = randomHex(32);
  const now = Date.now();
  const session: SessionRecord = {
    accessHash: digest(access),
    refreshHash: digest(refresh),
    userId,
    accessExpiresAt: now + ACCESS_TTL,
    refreshExpiresAt: now + REFRESH_DAYS * 24 * 60 * 60 * 1000,
  };
  db.sessions = [...db.sessions.filter((s) => s.refreshExpiresAt > now), session];
  setCookie('refreshToken', refresh, REFRESH_DAYS);
  return { status: 202, message: 'login', headers: { authorization: access } };
}

function takeRefreshSession(db: LocalDb): SessionRecord {
  const token = readRefreshToken();
  const refreshHash = token ? digest(token) : null;
  const session = db.sessions.find((s) => s.refreshHash === refreshHash && s.refreshExpiresAt > Date.now());
  if (!session) throw notFound('Refresh token not found');
  db.sessions = db.sessions.filter((s) => s !== session);
  return session;
}

const createCode = () => randomHex(4).slice(0, CODE_LENGTH);

interface CodeRecord { codeHash: string; verified: boolean; attempts: number }

/** 시도 횟수를 저장해야 하므로 예외 대신 결과를 돌려주고, 저장이 끝난 뒤에 던진다. */
function checkCode(record: CodeRecord, codeHash: string): boolean {
  if (record.attempts >= MAX_ATTEMPTS) return false;
  if (record.codeHash !== codeHash) {
    record.attempts += 1;
    return false;
  }
  record.verified = true;
  return true;
}

export const authRoutes = [
  route('POST', '/auth/login', async ({ body }) => {
    const userId = readString(body, 'userId').trim();
    const password = readString(body, 'password');
    const user = readDb().users.find((u) => u.userId === userId);
    if (!user) throw notFound('User not found');
    if (!user.password || !(await verifyPassword(password, user.password))) {
      throw new ApiError(400, 'Password validation failed');
    }
    return updateDb((db) => issueTokens(db, userId));
  }),

  route('POST', '/auth/reissue', () => updateDb((db) => {
    const session = takeRefreshSession(db);
    if (!db.users.some((u) => u.userId === session.userId)) throw unauthorized();
    return { ...issueTokens(db, session.userId), message: 'access token reissue' };
  })),

  route('POST', '/auth/logout', () => {
    updateDb(takeRefreshSession);
    deleteCookie('refreshToken');
    return { message: 'logout' };
  }),

  route('POST', '/auth/email', ({ body }) => {
    const email = readEmail(body);
    const code = createCode();
    updateDb((db) => {
      const emailHash = keyedDigest(db.pepper, email);
      if (db.users.some((u) => u.emailHash === emailHash)) throw badRequest('User email already exists');
      db.emailCodes = [
        ...db.emailCodes.filter((c) => c.emailHash !== emailHash && c.expiresAt > Date.now()),
        { emailHash, codeHash: keyedDigest(db.pepper, code), verified: false, attempts: 0, expiresAt: Date.now() + CODE_TTL },
      ];
    });
    deliverLocalMail({ to: email, subject: '이메일 인증코드', body: '회원가입 화면에 아래 인증코드를 입력해주세요.', value: code });
    return { message: 'send email verification code' };
  }),

  route('PATCH', '/auth/email/valid', ({ body }) => {
    const email = readEmail(body);
    const code = readString(body, 'authorizationCode').trim().toLowerCase();
    const ok = updateDb((db) => {
      const emailHash = keyedDigest(db.pepper, email);
      const record = db.emailCodes.find((c) => c.emailHash === emailHash && c.expiresAt > Date.now());
      if (!record) throw notFound('Email validation not found');
      return checkCode(record, keyedDigest(db.pepper, code));
    });
    if (!ok) throw badRequest('Email verification failed');
    return { message: 'verify email code' };
  }),

  route('POST', '/auth/user-id', ({ body }) => {
    const email = readEmail(body);
    const db = readDb();
    const user = db.users.find((u) => u.emailHash === keyedDigest(db.pepper, email));
    if (!user) throw notFound('User not found');
    deliverLocalMail({ to: email, subject: '아이디 안내', body: `${user.name}님의 아이디입니다.`, value: user.userId });
    return { message: 'send user id retrieval code' };
  }),

  route('POST', '/auth/password', ({ body }) => {
    const email = readEmail(body);
    const userId = readString(body, 'userId').trim();
    const code = createCode();
    updateDb((db) => {
      const emailHash = keyedDigest(db.pepper, email);
      if (!db.users.some((u) => u.userId === userId && u.emailHash === emailHash)) throw notFound('User not found');
      db.passwordCodes = [
        ...db.passwordCodes.filter((c) => c.userId !== userId && c.expiresAt > Date.now()),
        { userId, emailHash, codeHash: keyedDigest(db.pepper, code), verified: false, attempts: 0, expiresAt: Date.now() + CODE_TTL },
      ];
    });
    deliverLocalMail({ to: email, subject: '비밀번호 재설정 인증코드', body: '비밀번호 찾기 화면에 아래 인증코드를 입력해주세요.', value: code });
    return { message: 'send verification code' };
  }),

  // 서버 계약상 코드만 전달되므로, 아직 쓰지 않은 모든 요청과 비교한다.
  route('PATCH', '/auth/password/valid', ({ body }) => {
    const code = readString(body, 'authorizationCode').trim().toLowerCase();
    const ok = updateDb((db) => {
      const codeHash = keyedDigest(db.pepper, code);
      return db.passwordCodes
        .filter((c) => !c.verified && c.expiresAt > Date.now())
        .map((record) => checkCode(record, codeHash))
        .some(Boolean);
    });
    if (!ok) throw notFound('Random string key not found');
    return { message: 'success verify' };
  }),
];
