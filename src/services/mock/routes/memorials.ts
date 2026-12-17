import { nextId, readDb, updateDb } from '../db';
import { ApiError, badRequest, notFound } from '../errors';
import { queryNumber, queryNumbers, readNumber, readString, route } from '../http';
import type { CommitRecord, LocalDb, MemorialRecord, PullRequestRecord } from '../types';
import { chiefsOf, rankedBows, totalBows } from './bows';

const DAY = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 10;

const pad = (value: number) => String(value).padStart(2, '0');
const dateOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toBowTime = (d: Date) => `${dateOf(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const toTracingTime = (d: Date) => `${dateOf(d)}/${pad(d.getHours())}:${pad(d.getMinutes())}`;

function toClock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}

export function findMemorial(db: LocalDb, memorialId: number): MemorialRecord {
  const memorial = db.memorials.find((m) => m.memorialId === memorialId);
  if (!memorial) throw notFound('Memorial Not Found');
  return memorial;
}

export function approvedOf(db: LocalDb, memorialId: number): { pr: PullRequestRecord; commit: CommitRecord } {
  const pr = db.pullRequests.find((p) => p.memorialId === memorialId && p.state === 'APPROVED');
  const commit = db.commits.find((c) => c.memorialCommitId === pr?.toCommitId);
  if (!pr || !commit) throw notFound('Memorial Not Found');
  return { pr, commit };
}

function toMemorialResponse(db: LocalDb, memorial: MemorialRecord) {
  const { pr, commit } = approvedOf(db, memorial.memorialId);
  return {
    memorialId: memorial.memorialId,
    characterId: memorial.characterId,
    chiefs: chiefsOf(db, memorial.memorialId),
    bowCount: totalBows(db, memorial.memorialId),
    memorialCommitId: commit.memorialCommitId,
    content: commit.content,
    userId: commit.userId,
    createdAt: commit.createdAt,
    mergerId: pr.mergerId,
    updatedAt: pr.updatedAt,
  };
}

function listMemorials(db: LocalDb, orderBy: string, page: number, characters?: number[]) {
  const rows = db.memorials
    .filter((m) => !characters || characters.includes(m.characterId))
    .map((m) => ({
      memorialId: m.memorialId,
      characterId: m.characterId,
      updatedAt: approvedOf(db, m.memorialId).pr.updatedAt,
      bowCount: totalBows(db, m.memorialId),
    }));

  const orders: Record<string, (a: typeof rows[number], b: typeof rows[number]) => number> = {
    'recently-updated': (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    'lately-updated': (a, b) => a.updatedAt.localeCompare(b.updatedAt),
    'ascending-bow-count': (a, b) => a.bowCount - b.bowCount,
    'descending-bow-count': (a, b) => b.bowCount - a.bowCount,
  };
  if (!orders[orderBy]) throw badRequest('Order By is not defined');

  return {
    total: rows.length,
    values: rows.sort(orders[orderBy])
      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map(({ memorialId, characterId }) => ({ memorialId, characterId })),
  };
}

export const memorialRoutes = [
  route('GET', '/memorials', ({ query }) => ({
    message: 'memorials are successfully found.',
    data: listMemorials(readDb(), query.get('orderBy') ?? '', queryNumber(query, 'page') ?? 1),
  })),

  route('POST', '/memorials/character-filtered', ({ body }) => {
    const characters = typeof body === 'object' && body !== null && 'characters' in body && Array.isArray(body.characters)
      ? body.characters.map(Number)
      : [];
    return {
      message: 'memorials are successfully found.',
      data: listMemorials(readDb(), readString(body, 'orderBy'), readNumber(body, 'page'), characters),
    };
  }),

  route('GET', '/memorials/today-best', () => {
    const db = readDb();
    const today = dateOf(new Date());
    const counts = new Map<number, number>();
    for (const comment of db.comments) {
      if (dateOf(new Date(comment.createdAt)) === today) counts.set(comment.memorialId, (counts.get(comment.memorialId) ?? 0) + 1);
    }
    const [best] = [...counts].sort(([, a], [, b]) => b - a);
    if (!best) throw notFound('Top Memorial Not Found');
    const { memorialId, characterId } = findMemorial(db, best[0]);
    return { message: 'find memorial id by comments count', data: { memorialId, characterId } };
  }),

  route('GET', '/memorials/memorialIds', ({ query }) => {
    const db = readDb();
    const ids = queryNumbers(query, 'memorialIds');
    return {
      message: 'memorials are successfully found.',
      data: db.memorials.filter((m) => ids.includes(m.memorialId)).map((m) => toMemorialResponse(db, m)),
    };
  }),

  route('GET', '/memorials/chiefs/my', ({ requireUser }) => {
    const { userId } = requireUser();
    const db = readDb();
    return {
      message: 'my memorials are successfully found.',
      data: db.memorials.map((m) => m.memorialId).filter((id) => chiefsOf(db, id).includes(userId)),
    };
  }),

  route('GET', '/memorials/chiefs/:id', ({ params }) => {
    const db = readDb();
    return { message: 'chiefs are successfully found.', data: chiefsOf(db, findMemorial(db, Number(params.id)).memorialId) };
  }),

  // ── 절 ──
  route('POST', '/memorials/bow', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const memorialId = readNumber(body, 'memorialId');
    updateDb((db) => {
      findMemorial(db, memorialId);
      const now = new Date();
      const bow = db.bows.find((b) => b.memorialId === memorialId && b.userId === userId);
      if (!bow) {
        db.bows.push({ bowId: nextId(db), memorialId, userId, bowCount: 1, lastBowedAt: now.toISOString() });
        return;
      }
      const remaining = new Date(bow.lastBowedAt).getTime() + DAY - now.getTime();
      if (remaining > 0) {
        throw new ApiError(403, 'You have already bowed to this memorial within the last 24 hours', { remainTime: toClock(remaining) });
      }
      bow.bowCount += 1;
      bow.lastBowedAt = now.toISOString();
    });
    return { status: 201, message: 'bow is successfully done.' };
  }),

  route('GET', '/memorials/bow/status/:userId/:id', ({ params }) => {
    const db = readDb();
    const { memorialId } = findMemorial(db, Number(params.id));
    const bow = db.bows.find((b) => b.memorialId === memorialId && b.userId === params.userId);
    const availableAt = bow ? new Date(bow.lastBowedAt).getTime() + DAY : 0;
    const canBow = Date.now() >= availableAt;
    return { message: 'bow status', data: { canBow, availableAt: toBowTime(new Date(canBow ? Date.now() : availableAt)) } };
  }),

  route('GET', '/memorials/bow/:userId/:id', ({ params }) => {
    const db = readDb();
    const { memorialId } = findMemorial(db, Number(params.id));
    const ranking = rankedBows(db, memorialId);
    const index = ranking.findIndex((b) => b.userId === params.userId);
    const bow = ranking[index];
    return {
      message: 'bow',
      data: {
        bowId: bow?.bowId ?? null,
        memorialId,
        userId: params.userId,
        bowCount: bow?.bowCount ?? 0,
        curruntBowRanking: bow ? index + 1 : null,
        lastBowedAt: bow?.lastBowedAt ?? null,
      },
    };
  }),

  route('GET', '/memorials/bow/:id', ({ params }) => {
    const db = readDb();
    return { message: 'bow count', data: totalBows(db, findMemorial(db, Number(params.id)).memorialId) };
  }),

  // ── 방문 기록 ──
  route('GET', '/memorials/tracing', ({ query, requireUser }) => {
    const { userId } = requireUser();
    const size = queryNumber(query, 'size') ?? 5;
    const cursor = query.get('cursor');
    const visits = readDb().tracings
      .filter((t) => t.userId === userId)
      // 방문할 때마다 맨 뒤에 다시 추가되므로 뒤집으면 최근 순서다.
      .reverse()
      .map((t) => ({ memorialId: t.memorialId, viewedAt: toTracingTime(new Date(t.viewedAt)) }))
      .filter((t) => !cursor || t.viewedAt < cursor);
    // 커서가 분 단위라서, 같은 분에 본 기록이 페이지 경계에서 빠지지 않도록 함께 담는다.
    let end = Math.min(size, visits.length);
    while (end < visits.length && visits[end].viewedAt === visits[end - 1].viewedAt) end += 1;
    return { message: 'memorial tracing', data: { hasNext: end < visits.length, data: visits.slice(0, end) } };
  }),

  route('GET', '/memorials/:id', ({ params, viewer }) => {
    const user = viewer();
    const memorialId = Number(params.id);
    if (user) {
      updateDb((db) => {
        findMemorial(db, memorialId);
        db.tracings = db.tracings.filter((t) => !(t.userId === user.userId && t.memorialId === memorialId));
        db.tracings.push({ userId: user.userId, memorialId, viewedAt: new Date().toISOString() });
      });
    }
    const db = readDb();
    return { message: 'memorial is successfully found.', data: toMemorialResponse(db, findMemorial(db, memorialId)) };
  }),
];
