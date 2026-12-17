import { DEFAULT_PROFILE } from '../../../data/profile';
import { hashPassword, keyedDigest } from '../crypto';
import { readDb, updateDb } from '../db';
import { badRequest, notFound } from '../errors';
import { readImage, readString, readText, route } from '../http';
import type { LocalDb, UserRecord } from '../types';
import { normalizeEmail } from './auth';

const toUserResponse = ({ userId, name, remainToken, profile, role }: UserRecord) =>
  ({ userId, name, remainToken, profile, role });

function readPassword(body: unknown): string {
  const password = readString(body, 'password');
  if (password.length < 8 || password.length > 20 || !password.trim()) throw badRequest('password is invalid');
  return password;
}

function findUser(db: LocalDb, userId: string): UserRecord {
  const user = db.users.find((u) => u.userId === userId);
  if (!user) throw notFound('User not found');
  return user;
}

export const userRoutes = [
  route('POST', '/users/register', async ({ body }) => {
    const userId = readString(body, 'userId').trim();
    if (!/^[A-Za-z0-9_-]{6,16}$/.test(userId) || userId.startsWith('official-windeath44')) {
      throw badRequest('userId is invalid');
    }
    const name = readText(body, 'name', 20);
    const email = normalizeEmail(readString(body, 'email'));
    const password = await hashPassword(readPassword(body));

    updateDb((db) => {
      const emailHash = keyedDigest(db.pepper, email);
      const verification = db.emailCodes.find((c) => c.emailHash === emailHash && c.verified && c.expiresAt > Date.now());
      if (!verification) throw notFound('Email validation not found');
      if (db.users.some((u) => u.userId === userId)) throw badRequest('User Id already exists');
      if (db.users.some((u) => u.emailHash === emailHash)) throw badRequest('User email already exists');

      db.users.push({
        userId,
        name,
        profile: DEFAULT_PROFILE,
        // 로컬에는 신청을 검토해 줄 운영자가 없으므로, 이 브라우저의 첫 계정이 운영자를 겸한다.
        role: db.users.some((u) => u.password !== null) ? 'USER' : 'ADMIN',
        remainToken: 10000,
        createdAt: new Date().toISOString(),
        password,
        emailHash,
      });
      db.emailCodes = db.emailCodes.filter((c) => c !== verification);
    });
    return { status: 201, message: 'register user' };
  }),

  route('PATCH', '/users/retrieve/password', async ({ body }) => {
    const email = normalizeEmail(readString(body, 'email'));
    const password = await hashPassword(readPassword(body));
    updateDb((db) => {
      const emailHash = keyedDigest(db.pepper, email);
      const code = db.passwordCodes.find((c) => c.emailHash === emailHash && c.verified && c.expiresAt > Date.now());
      if (!code) throw notFound('Random string key not found');
      findUser(db, code.userId).password = password;
      db.passwordCodes = db.passwordCodes.filter((c) => c !== code);
      // 비밀번호가 바뀌면 기존 로그인은 모두 끊는다.
      db.sessions = db.sessions.filter((s) => s.userId !== code.userId);
    });
    return { status: 202, message: 'change password' };
  }),

  route('GET', '/users/profile', ({ requireUser }) => ({ message: 'find user', data: toUserResponse(requireUser()) })),

  route('GET', '/users', ({ query }) => {
    const ids = query.getAll('userIds');
    return { message: 'get users by ids', data: readDb().users.filter((u) => ids.includes(u.userId)).map(toUserResponse) };
  }),

  route('PATCH', '/users/change/name', ({ body, requireUser }) => {
    const { userId } = requireUser();
    const name = readText(body, 'name', 20);
    const user = updateDb((db) => Object.assign(findUser(db, userId), { name }));
    return { message: 'change name', data: toUserResponse(user) };
  }),

  route('PATCH', '/users/change/profile', async ({ body, requireUser }) => {
    const { userId } = requireUser();
    const profile = await readImage(body, 'profile');
    const user = updateDb((db) => Object.assign(findUser(db, userId), { profile }));
    return { message: 'change profile', data: toUserResponse(user) };
  }),

  route('DELETE', '/users', ({ requireUser }) => {
    const { userId } = requireUser();
    updateDb((db) => {
      db.users = db.users.filter((u) => u.userId !== userId);
      db.sessions = db.sessions.filter((s) => s.userId !== userId);
      db.passwordCodes = db.passwordCodes.filter((c) => c.userId !== userId);
      db.tracings = db.tracings.filter((t) => t.userId !== userId);
    });
    return { status: 202, message: 'delete user' };
  }),
];
