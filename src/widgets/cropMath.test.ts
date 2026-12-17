import { clampOffset, coverScale } from './cropMath';

describe('사진 자르기 계산', () => {
  const frame = { width: 100, height: 200 };

  it('가로·세로 사진 모두 틀을 빈틈없이 덮는다', () => {
    expect(coverScale({ width: 400, height: 200 }, frame)).toBe(1);
    expect(coverScale({ width: 50, height: 400 }, frame)).toBe(2);
  });

  it('틀 안에 빈 곳이 생기는 위치로는 움직이지 않는다', () => {
    const image = { width: 400, height: 200 };
    expect(clampOffset({ x: 30, y: 30 }, image, 1, frame)).toEqual({ x: 0, y: 0 });
    expect(clampOffset({ x: -999, y: -999 }, image, 1, frame)).toEqual({ x: -300, y: 0 });
    expect(clampOffset({ x: -120, y: 0 }, image, 1, frame)).toEqual({ x: -120, y: 0 });
  });
});
