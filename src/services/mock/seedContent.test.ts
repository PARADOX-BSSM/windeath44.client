import { describe, expect, it } from 'vitest';
import { DEATH_REASONS } from '../../data/deathReasons';
import { REAL_ANIMES, SAMPLE_APPLICATIONS, SAMPLE_MEMORIALS } from './seedContent';

const all = [...SAMPLE_MEMORIALS, ...SAMPLE_APPLICATIONS];
/** public/assets/characters 안의 초상화 이름 */
const portraits = Object.keys(import.meta.glob('../../../public/assets/characters/*.svg'))
  .map((path) => path.slice(path.lastIndexOf('/') + 1, -'.svg'.length));

describe('견본 데이터', () => {
  it('추모관 12개, 신청 3개', () => {
    expect(SAMPLE_MEMORIALS).toHaveLength(12);
    expect(SAMPLE_APPLICATIONS).toHaveLength(3);
  });

  it.each(all.map((c) => [c.name, c] as const))('%s: 사인·날짜·작품·초상화가 맞다', (_, c) => {
    expect(DEATH_REASONS).toContain(c.deathReason);
    expect(c.deathOfDay).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(REAL_ANIMES.map((a) => a.name)).toContain(c.anime);
    expect(portraits).toContain(c.key);
  });

  it('반려된 신청은 스파이크 스피겔 하나', () => {
    expect(SAMPLE_APPLICATIONS.filter((a) => a.rejectedReason).map((a) => a.name)).toEqual(['스파이크 스피겔']);
  });

  it('초상화 키가 겹치지 않는다', () => {
    expect(new Set(all.map((c) => c.key)).size).toBe(all.length);
  });
});
