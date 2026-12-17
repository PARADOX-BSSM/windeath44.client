import { LOCAL_DB_KEY } from '../localData';
import { ApiError } from './errors';
import { createSeed } from './seed';
import type { LocalDb } from './types';

function isLocalDb(value: unknown): value is LocalDb {
  return typeof value === 'object' && value !== null
    && 'version' in value && value.version === 1
    && 'users' in value && Array.isArray(value.users)
    && 'memorials' in value && Array.isArray(value.memorials);
}

function persist(db: LocalDb): void {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
  } catch {
    throw new ApiError(507, 'Local storage quota exceeded');
  }
}

/** 매번 저장소에서 읽는다. 다른 탭에서 바꾼 내용도 다음 요청부터 바로 반영된다. */
export function readDb(): LocalDb {
  const raw = localStorage.getItem(LOCAL_DB_KEY);
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isLocalDb(parsed)) return parsed;
    } catch { /* 손상된 데이터는 아래에서 새로 만든다 */ }
  }
  const seed = createSeed();
  persist(seed);
  return seed;
}

/** mutate가 예외를 던지면 아무것도 저장되지 않는다. */
export function updateDb<T>(mutate: (db: LocalDb) => T): T {
  const db = readDb();
  const result = mutate(db);
  persist(db);
  return result;
}

export function nextId(db: LocalDb): number {
  db.lastId += 1;
  return db.lastId;
}
