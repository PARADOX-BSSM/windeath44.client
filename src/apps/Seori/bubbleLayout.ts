const MARGIN = 8;
/** 꼬리 끝이 말풍선 폭의 어디쯤에 오는지 (기존 클라이언트와 같은 위치) */
const TAIL_AT = 0.35;
const TAIL_INSET = 16;

export interface BubbleLayout {
  /** 설이의 왼쪽 끝 기준 말풍선의 왼쪽 위치 */
  left: number;
  /** 말풍선의 왼쪽 끝 기준 꼬리 위치 */
  tail: number;
}

/**
 * 말풍선은 설이 위 가운데에 놓는다. 화면 밖으로 나가면 안쪽으로 밀고, 꼬리는 원래 가리키던 곳을 따라간다.
 * 모든 값은 작업 영역 기준 px.
 */
export function layoutBubble(seoriX: number, seoriWidth: number, bubbleWidth: number, areaWidth: number): BubbleLayout {
  const ideal = seoriX + seoriWidth / 2 - bubbleWidth / 2;
  const left = Math.max(MARGIN, Math.min(ideal, areaWidth - bubbleWidth - MARGIN));
  const tail = Math.max(TAIL_INSET, Math.min(ideal - left + bubbleWidth * TAIL_AT, bubbleWidth - TAIL_INSET));
  return { left: left - seoriX, tail };
}

export function bubbleMaxWidth(areaWidth: number): number {
  return areaWidth - MARGIN * 2;
}
