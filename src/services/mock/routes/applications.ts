import { nextId, readDb, updateDb } from '../db';
import { ApiError, forbidden, notFound } from '../errors';
import { cursorPage, queryNumber, readNumber, readText, route, type RouteContext } from '../http';
import type { ApplicationRecord, LocalDb, UserRecord } from '../types';
import { createCommit, createPullRequest } from './pullRequests';

const MAX_CONTENT = 20_000;
const STATES = { 1: 'APPROVED', 2: 'REJECTED', 3: 'PENDING' } as const;

const toApplicationResponse = ({ likedBy, createdAt, ...application }: ApplicationRecord, viewerId?: string) => ({
  ...application,
  createdAt: createdAt.slice(0, 10),
  likes: likedBy.length,
  didUserLiked: viewerId !== undefined && likedBy.includes(viewerId),
});

function findApplication(db: LocalDb, id: number): ApplicationRecord {
  const application = db.applications.find((a) => a.memorialApplicationId === id);
  if (!application) throw notFound('Memorial application not found');
  return application;
}

function requireAdmin(user: UserRecord): void {
  if (user.role !== 'ADMIN') throw forbidden('Admin permission required');
}

/** 검토가 끝난 신청은 고치거나 지울 수 없다. */
function findEditable(db: LocalDb, id: number, user: UserRecord): ApplicationRecord {
  const application = findApplication(db, id);
  if (application.userId !== user.userId || application.state !== 'PENDING') throw forbidden();
  return application;
}

function requireNotMemorialized(db: LocalDb, characterId: number): void {
  if (db.memorials.some((m) => m.characterId === characterId)) throw new ApiError(409, 'Already memorialized');
}

function listApplications(
  { query }: RouteContext,
  viewerId: string | undefined,
  filter: (a: ApplicationRecord) => boolean,
) {
  const applications = readDb().applications
    .filter(filter)
    .sort((a, b) => b.memorialApplicationId - a.memorialApplicationId);
  const page = cursorPage(
    applications, (a) => a.memorialApplicationId, queryNumber(query, 'cursorId'), queryNumber(query, 'size') ?? 10,
  );
  return { hasNext: page.hasNext, data: page.data.map((a) => toApplicationResponse(a, viewerId)) };
}

export const applicationRoutes = [
  route('POST', '/applications/apply', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const characterId = readNumber(body, 'characterId');
    const content = readText(body, 'content', MAX_CONTENT);
    updateDb((db) => {
      if (!db.characters.some((c) => c.characterId === characterId)) throw notFound('Character not found');
      if (db.applications.some((a) => a.userId === userId && a.characterId === characterId)) {
        throw new ApiError(409, 'Already memorial application');
      }
      requireNotMemorialized(db, characterId);
      db.applications.push({
        memorialApplicationId: nextId(db), userId, characterId, content,
        state: 'PENDING', createdAt: new Date().toISOString(), likedBy: [],
      });
    });
    return { status: 201, message: 'apply memorial' };
  }),

  route('GET', '/applications/my', (ctx) => {
    const { userId } = ctx.requireUser();
    return { message: 'find my memorial applications', data: listApplications(ctx, userId, (a) => a.userId === userId) };
  }),

  route('GET', '/applications', (ctx) => {
    const code = queryNumber(ctx.query, 'memorizingCode');
    const state = code === 1 || code === 2 || code === 3 ? STATES[code] : null;
    return {
      message: 'find memorials application with cursor',
      data: listApplications(ctx, ctx.viewer()?.userId, (a) => state === null || a.state === state),
    };
  }),

  route('PATCH', '/applications/approve/:id', ({ params, requireUser }) => {
    const admin = requireUser();
    requireAdmin(admin);
    updateDb((db) => {
      const application = findApplication(db, Number(params.id));
      const character = db.characters.find((c) => c.characterId === application.characterId);
      if (!character) throw notFound('Character not found');
      requireNotMemorialized(db, character.characterId);

      const memorialId = nextId(db);
      db.memorials.push({ memorialId, characterId: character.characterId, creatorId: application.userId });
      createPullRequest(db, createCommit(db, memorialId, application.userId, application.content), admin.userId, 'APPROVED');
      character.state = 'MEMORIALIZING';

      application.state = 'APPROVED';
      for (const other of db.applications) {
        if (other !== application && other.characterId === character.characterId && other.state === 'PENDING') {
          other.state = 'REJECTED';
        }
      }
    });
    return { status: 202, message: 'approve memorial application' };
  }),

  route('PATCH', '/applications/cancel/:id', ({ params, body, requireUser }) => {
    requireAdmin(requireUser());
    const rejectedReason = readText(body, 'rejectReason', 200);
    updateDb((db) => {
      const application = findApplication(db, Number(params.id));
      if (application.state !== 'PENDING') throw forbidden();
      Object.assign(application, { state: 'REJECTED', rejectedReason });
    });
    return { status: 202, message: 'cancel memorial application' };
  }),

  route('POST', '/applications/likes/:id', ({ params, requireUser }) => {
    const { userId } = requireUser();
    updateDb((db) => {
      const application = findApplication(db, Number(params.id));
      if (!application.likedBy.includes(userId)) application.likedBy.push(userId);
    });
    return { status: 201, message: 'like memorial application' };
  }),

  route('DELETE', '/applications/likes/:id', ({ params, requireUser }) => {
    const { userId } = requireUser();
    updateDb((db) => {
      const application = findApplication(db, Number(params.id));
      application.likedBy = application.likedBy.filter((id) => id !== userId);
    });
    return { status: 202, message: 'unlike memorial application' };
  }),

  route('GET', '/applications/:id', ({ params, viewer }) => ({
    message: 'find memorial application',
    data: toApplicationResponse(findApplication(readDb(), Number(params.id)), viewer()?.userId),
  })),

  route('PATCH', '/applications/:id', ({ params, body, requireUser }) => {
    const user = requireUser();
    const content = readText(body, 'content', MAX_CONTENT);
    updateDb((db) => { findEditable(db, Number(params.id), user).content = content; });
    return { message: 'update memorial application' };
  }),

  route('DELETE', '/applications/:id', ({ params, requireUser }) => {
    const user = requireUser();
    updateDb((db) => {
      const application = findEditable(db, Number(params.id), user);
      db.applications = db.applications.filter((a) => a !== application);
      // 이 신청을 위해 만든 캐릭터도 함께 정리해, 이미지가 저장 공간에 남지 않게 한다.
      const stillUsed = db.applications.some((a) => a.characterId === application.characterId);
      if (!stillUsed) {
        db.characters = db.characters.filter((c) => c.characterId !== application.characterId || c.state === 'MEMORIALIZING');
      }
    });
    return { message: 'delete memorial application' };
  }),
];
