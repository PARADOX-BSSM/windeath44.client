import { useSyncExternalStore } from 'react';

/** 기존 클라이언트와 같은 한도 */
export const MAX_DESKTOPS = 5;

export interface VirtualDesktops {
  count: number;
  current: number;
  /** 창 id → 데스크탑 번호(0부터) */
  assignment: Readonly<Record<string, number>>;
}

const INITIAL: VirtualDesktops = { count: 1, current: 0, assignment: {} };

let state = INITIAL;
const listeners = new Set<() => void>();

function set(next: VirtualDesktops) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getVirtualDesktops(): VirtualDesktops {
  return state;
}

export function useVirtualDesktops(): VirtualDesktops {
  return useSyncExternalStore(subscribe, getVirtualDesktops, getVirtualDesktops);
}

/** 아직 배정되지 않은 창은 지금 보고 있는 데스크탑의 창이다. */
export function desktopOf(windowId: string, desktops: VirtualDesktops = state): number {
  return desktops.assignment[windowId] ?? desktops.current;
}

/** 열린 창 목록에 맞춘다. 처음 보는 창은 지금 데스크탑에 두고, 닫힌 창은 지운다. */
export function syncWindows(windowIds: readonly string[]): void {
  const assignment: Record<string, number> = {};
  for (const id of windowIds) assignment[id] = desktopOf(id);
  const before = Object.keys(state.assignment);
  const changed = before.length !== windowIds.length || windowIds.some((id) => !(id in state.assignment));
  if (changed) set({ ...state, assignment });
}

export function switchDesktop(index: number): void {
  if (index === state.current || index < 0 || index >= state.count) return;
  set({ ...state, current: index });
}

export function addDesktop(): 'added' | 'max' {
  if (state.count >= MAX_DESKTOPS) return 'max';
  set({ ...state, count: state.count + 1 });
  return 'added';
}

/** 마지막 데스크탑을 지운다. 그 위의 창은 바로 앞 데스크탑으로 옮긴다. */
export function removeDesktop(): 'removed' | 'min' {
  if (state.count <= 1) return 'min';
  const removed = state.count - 1;
  const assignment = Object.fromEntries(
    Object.entries(state.assignment).map(([id, desktop]) => [id, desktop === removed ? removed - 1 : desktop]),
  );
  set({ count: removed, current: Math.min(state.current, removed - 1), assignment });
  return 'removed';
}

export function resetVirtualDesktops(): void {
  set(INITIAL);
}
