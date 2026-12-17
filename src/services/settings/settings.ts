import { useSyncExternalStore } from 'react';

export type ScreenRatio = '4:3' | '16:9';

export interface SettingsState {
  screenRatio: ScreenRatio;
  showBootNotification: boolean;
  showSeori: boolean;
  seoriScale: number;
}

export const SEORI_SCALE = { min: 0.5, max: 1.5, step: 0.1 } as const;

export const defaultSettings: SettingsState = {
  screenRatio: '4:3',
  showBootNotification: true,
  showSeori: true,
  seoriScale: 1,
};

const STORAGE_KEY = 'windeath44_settings';
const listeners = new Set<() => void>();
let current: SettingsState | null = null;

/** 저장된 값은 사용자가 고치거나 이전 버전이 남긴 것일 수 있으므로 항목마다 확인한다. */
function parseSettings(raw: string | null): SettingsState {
  if (!raw) return defaultSettings;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return defaultSettings;
    const saved = value as Partial<Record<keyof SettingsState, unknown>>;
    const scale = saved.seoriScale;
    return {
      screenRatio: saved.screenRatio === '16:9' ? '16:9' : '4:3',
      showBootNotification: saved.showBootNotification !== false,
      showSeori: saved.showSeori !== false,
      seoriScale: typeof scale === 'number' && scale >= SEORI_SCALE.min && scale <= SEORI_SCALE.max
        ? scale : defaultSettings.seoriScale,
    };
  } catch {
    return defaultSettings;
  }
}

export function getSettings(): SettingsState {
  current ??= parseSettings(localStorage.getItem(STORAGE_KEY));
  return current;
}

export function updateSettings(patch: Partial<SettingsState>): void {
  current = { ...getSettings(), ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useSettings(): SettingsState {
  return useSyncExternalStore(subscribe, getSettings, () => defaultSettings);
}
