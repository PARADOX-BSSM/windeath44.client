import { useSyncExternalStore } from 'react';

/**
 * 손가락으로 쓰는 작은 화면(세로·가로로 든 휴대폰)에서만 모바일 셸을 쓴다.
 * PC에서 브라우저 창을 줄였다고 셸이 바뀌지 않도록 너비만으로 판단하지 않는다.
 */
const QUERY = '(pointer: coarse) and (max-width: 640px), (pointer: coarse) and (max-height: 480px)';

const media = () => (typeof window !== 'undefined' && 'matchMedia' in window ? window.matchMedia(QUERY) : null);

export const isMobileScreen = (): boolean => media()?.matches ?? false;

function subscribe(listener: () => void): () => void {
  const list = media();
  list?.addEventListener('change', listener);
  return () => list?.removeEventListener('change', listener);
}

export const useIsMobile = (): boolean => useSyncExternalStore(subscribe, isMobileScreen, () => false);
