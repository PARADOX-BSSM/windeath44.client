import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useWindowId } from '@windeath44/core/window';

/**
 * 휴대폰의 뒤로 가기가 창 안에서 할 일.
 * 창마다 몇 번 되돌아갈 수 있는지(depth)와 그 방법을 등록해두면 모바일 셸이 사용한다.
 */
interface BackEntry {
  depth: number;
  back: () => void;
}

let entries: ReadonlyMap<string, BackEntry> = new Map();
const listeners = new Set<() => void>();

function update(change: (next: Map<string, BackEntry>) => void): void {
  const next = new Map(entries);
  change(next);
  entries = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useBackHandler(depth: number, back: () => void): void {
  const windowId = useWindowId();
  const backRef = useRef(back);
  backRef.current = back;

  useEffect(() => {
    if (!windowId || depth === 0) return;
    update((next) => next.set(windowId, { depth, back: () => backRef.current() }));
    return () => update((next) => next.delete(windowId));
  }, [windowId, depth]);
}

export const useBackEntries = () => useSyncExternalStore(subscribe, () => entries, () => entries);
