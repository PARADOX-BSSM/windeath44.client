import { nextId, readDb, updateDb } from '../db';
import { ApiError, forbidden, notFound } from '../errors';
import { readNumber, readText, route } from '../http';
import { compareContents } from '../merge';
import type { CommitRecord, LocalDb, PullRequestRecord } from '../types';
import { chiefsOf, totalBows } from './bows';
import { findMemorial } from './memorials';

const MAX_CONTENT = 20_000;

function findPullRequest(db: LocalDb, id: number): PullRequestRecord {
  const pr = db.pullRequests.find((p) => p.memorialPullRequestId === id);
  if (!pr) throw notFound('Memorial Pull Request Not Found');
  return pr;
}

function findCommit(db: LocalDb, id: number): CommitRecord {
  const commit = db.commits.find((c) => c.memorialCommitId === id);
  if (!commit) throw notFound('Memorial Commit Not Found');
  return commit;
}

const approvedCommitId = (db: LocalDb, memorialId: number): number | null =>
  db.pullRequests.find((p) => p.memorialId === memorialId && p.state === 'APPROVED')?.toCommitId ?? null;

function toPullRequestResponse(db: LocalDb, pr: PullRequestRecord) {
  const memorial = findMemorial(db, pr.memorialId);
  return {
    memorialPullRequestId: pr.memorialPullRequestId,
    userId: pr.userId,
    memorialCommit: findCommit(db, pr.toCommitId),
    memorial: { memorialId: memorial.memorialId, characterId: memorial.characterId, bowCount: totalBows(db, memorial.memorialId) },
    state: pr.state,
    updatedAt: pr.updatedAt,
  };
}

export function createCommit(db: LocalDb, memorialId: number, userId: string, content: string): CommitRecord {
  findMemorial(db, memorialId);
  const commit: CommitRecord = {
    memorialCommitId: nextId(db), memorialId, userId, content, createdAt: new Date().toISOString(),
  };
  db.commits.push(commit);
  return commit;
}

export function createPullRequest(
  db: LocalDb,
  commit: CommitRecord,
  userId: string,
  state: 'PENDING' | 'APPROVED' = 'PENDING',
): PullRequestRecord {
  const fromCommitId = approvedCommitId(db, commit.memorialId);
  if (db.pullRequests.some((p) => p.fromCommitId === fromCommitId && p.toCommitId === commit.memorialCommitId)) {
    throw new ApiError(409, 'Memorial Pull Request Already Sent');
  }
  const pr: PullRequestRecord = {
    memorialPullRequestId: nextId(db),
    memorialId: commit.memorialId,
    userId,
    mergerId: state === 'APPROVED' ? userId : null,
    fromCommitId,
    toCommitId: commit.memorialCommitId,
    state,
    updatedAt: new Date().toISOString(),
  };
  db.pullRequests.push(pr);
  return pr;
}

function requireChief(db: LocalDb, memorialId: number, userId: string): void {
  if (!chiefsOf(db, memorialId).includes(userId)) throw forbidden('Only memorial chiefs can merge commits');
}

function merge(db: LocalDb, pr: PullRequestRecord, mergerId: string): void {
  if (pr.state === 'APPROVED') throw new ApiError(409, 'Memorial Pull Request Already Approved');
  const now = new Date().toISOString();
  for (const other of db.pullRequests) {
    // 지난 버전의 updatedAt은 그대로 둔다. 바꾸면 수정 기록의 날짜가 모두 오늘로 보인다.
    if (other.memorialId === pr.memorialId && other.state === 'APPROVED') other.state = 'STORED';
  }
  pr.state = 'APPROVED';
  pr.mergerId = mergerId;
  pr.updatedAt = now;
}

/** 요청이 만들어진 뒤 문서가 바뀌었을 수 있으므로, 항상 지금 공개된 내용과 비교한다. */
function compareWithCurrent(db: LocalDb, pr: PullRequestRecord) {
  const currentId = approvedCommitId(db, pr.memorialId);
  const current = currentId === null ? '' : findCommit(db, currentId).content;
  return compareContents(current, findCommit(db, pr.toCommitId).content);
}

export const pullRequestRoutes = [
  route('POST', '/memorials/commit', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const memorialId = readNumber(body, 'memorialId');
    const content = readText(body, 'content', MAX_CONTENT);
    const commit = updateDb((db) => createCommit(db, memorialId, userId, content));
    return { status: 201, message: 'commit is successfully created.', data: commit.memorialCommitId };
  }),

  route('POST', '/memorials/pull-request', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const commitId = readNumber(body, 'memorialCommitId');
    const pr = updateDb((db) => createPullRequest(db, findCommit(db, commitId), userId));
    return { status: 201, message: 'pull request is successfully created.', data: pr.memorialPullRequestId };
  }),

  route('GET', '/memorials/pull-requests/:id', ({ params }) => {
    const db = readDb();
    const { memorialId } = findMemorial(db, Number(params.id));
    return {
      message: 'pull requests are successfully found.',
      data: db.pullRequests.filter((p) => p.memorialId === memorialId).map((p) => toPullRequestResponse(db, p)),
    };
  }),

  route('GET', '/memorials/pull-request/:id/diff', ({ params }) => {
    const db = readDb();
    const pr = findPullRequest(db, Number(params.id));
    const { mergeable, conflict } = compareWithCurrent(db, pr);
    return {
      message: 'pull request diff',
      data: {
        memorialPullRequestId: pr.memorialPullRequestId,
        diffContent: conflict,
        hasConflicts: !mergeable,
        userId: pr.userId,
        createdAt: pr.updatedAt,
      },
    };
  }),

  route('PATCH', '/memorials/merge', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const id = readNumber(body, 'memorialPullRequestId');
    updateDb((db) => {
      const pr = findPullRequest(db, id);
      requireChief(db, pr.memorialId, userId);
      if (pr.state !== 'APPROVED' && !compareWithCurrent(db, pr).mergeable) {
        throw new ApiError(409, 'Memorial merge conflict detected');
      }
      merge(db, pr, userId);
    });
    return { message: 'pull request is successfully merged.' };
  }),

  route('PATCH', '/memorials/reject', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const id = readNumber(body, 'memorialPullRequestId');
    updateDb((db) => {
      const pr = findPullRequest(db, id);
      requireChief(db, pr.memorialId, userId);
      if (pr.state !== 'PENDING') throw new ApiError(409, 'Memorial Pull Request Already Approved');
      pr.state = 'REJECTED';
      pr.updatedAt = new Date().toISOString();
    });
    return { message: 'pull request is successfully rejected.' };
  }),

  route('PATCH', '/memorials/resolve', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const id = readNumber(body, 'memorialPullRequestId');
    const resolved = readText(body, 'resolved', MAX_CONTENT);
    updateDb((db) => {
      const pr = findPullRequest(db, id);
      requireChief(db, pr.memorialId, userId);
      if (pr.state !== 'PENDING') throw new ApiError(409, 'Memorial Pull Request Already Approved');
      pr.state = 'RESOLVED';
      pr.updatedAt = new Date().toISOString();
      const commit = createCommit(db, pr.memorialId, pr.userId, resolved);
      merge(db, createPullRequest(db, commit, pr.userId), userId);
    });
    return { message: 'conflict is successfully resolved.' };
  }),
];
