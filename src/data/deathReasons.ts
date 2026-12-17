/** 서버 CauseOfDeath enum의 표기. API에는 이 문자열을 그대로 보내야 한다. */
export const DEATH_REASONS = [
  '자연사(自然死)',
  '병사(病死)',
  '자살(自殺)',
  '불명사(不明死)',
  '타살(他殺)',
  '돌연사(突然死)',
] as const;
