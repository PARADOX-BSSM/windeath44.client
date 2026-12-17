import { useEffect, useRef } from 'react';
import { useWindowManager } from '@windeath44/core/window';
import { useBackEntries } from '../../services/window/backStack';

const STATE_KEY = 'windeath44Depth';

const depthOf = (state: unknown): number => {
  const depth = typeof state === 'object' && state !== null ? (state as Record<string, unknown>)[STATE_KEY] : 0;
  return typeof depth === 'number' ? depth : 0;
};

/**
 * 브라우저의 뒤로 가기로 맨 위 창을 되돌리거나 닫는다.
 * 열린 창과 창 안의 화면 수만큼 방문 기록을 쌓아두고, 화면에서 직접 닫으면 쌓아둔 기록도 함께 걷어낸다.
 */
export function useHistoryBack(): void {
  const { windows, close } = useWindowManager();
  const entries = useBackEntries();
  const pushed = useRef(0);

  const depth = windows.reduce((sum, win) => sum + (win.closable ? 1 : 0) + (entries.get(win.id)?.depth ?? 0), 0);

  const back = () => {
    const top = windows.reduce<typeof windows[number] | null>((a, b) => (!a || b.zIndex > a.zIndex ? b : a), null);
    if (!top) return;
    const entry = entries.get(top.id);
    if (entry) entry.back();
    else if (top.closable) close(top.id);
  };
  const backRef = useRef(back);
  backRef.current = back;

  useEffect(() => {
    // 새로고침하면 이전 기록의 번호가 남아 있다.
    window.history.replaceState(null, '');
    pushed.current = 0;

    const onPopState = (event: PopStateEvent) => {
      const target = depthOf(event.state);
      if (target > pushed.current) {
        window.history.go(pushed.current - target); // 닫은 창은 앞으로 가기로 되살릴 수 없다.
      } else if (target < pushed.current) {
        pushed.current = target;
        backRef.current();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (depth > pushed.current) {
      for (let i = pushed.current + 1; i <= depth; i++) window.history.pushState({ [STATE_KEY]: i }, '');
    } else if (depth < pushed.current) {
      window.history.go(depth - pushed.current);
    }
    pushed.current = depth;
  }, [depth]);
}
