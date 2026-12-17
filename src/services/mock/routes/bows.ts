import type { BowRecord, LocalDb } from '../types';

export const totalBows = (db: LocalDb, memorialId: number): number =>
  db.bows.reduce((sum, bow) => (bow.memorialId === memorialId ? sum + bow.bowCount : sum), 0);

/** 절 횟수가 많은 순서. 같으면 먼저 시작한 사람이 앞선다. */
export const rankedBows = (db: LocalDb, memorialId: number): BowRecord[] =>
  db.bows
    .filter((bow) => bow.memorialId === memorialId)
    .sort((a, b) => b.bowCount - a.bowCount || a.bowId - b.bowId);

/** 상주: 절을 가장 많이 한 3명과 추모관을 만든 사람 (서버 MemorialChiefService.getChiefs) */
export function chiefsOf(db: LocalDb, memorialId: number): string[] {
  const top = rankedBows(db, memorialId).slice(0, 3).map((bow) => bow.userId);
  const creatorId = db.memorials.find((m) => m.memorialId === memorialId)?.creatorId;
  return creatorId && !top.includes(creatorId) ? [...top, creatorId] : top;
}
