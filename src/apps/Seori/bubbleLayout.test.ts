import { layoutBubble } from './bubbleLayout';

describe('layoutBubble', () => {
  it('설이 위 가운데에 두고, 꼬리는 폭의 35% 지점에 둔다', () => {
    // 설이: 500~600, 말풍선 폭 300 → 400~700
    expect(layoutBubble(500, 100, 300, 1200)).toEqual({ left: -100, tail: 105 });
  });

  it('화면 왼쪽 끝에서는 안쪽으로 밀고, 꼬리는 밀린 만큼 왼쪽으로 옮긴다', () => {
    const { left, tail } = layoutBubble(0, 100, 300, 1200);
    expect(left).toBe(8);
    expect(tail).toBe(16); // 원래 자리(-100 + 105 - 8)는 끝을 넘으므로 가장자리에서 멈춘다
  });

  it('화면 오른쪽 끝에서는 안쪽으로 민다', () => {
    const { left, tail } = layoutBubble(1100, 100, 300, 1200);
    expect(1100 + left + 300).toBe(1192);
    expect(tail).toBe(213); // 300 * 0.35 + 밀린 거리 108
  });
});
