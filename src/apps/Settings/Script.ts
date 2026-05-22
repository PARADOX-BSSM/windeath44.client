import { useState, useCallback, useMemo } from 'react';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import { deleteAccount } from '../../services/api/user';
import { getCookie, deleteCookie } from '../../services/api/cookie';
import { fetchUser } from '../../services/api/user';
import { type SettingsState, defaultSettings } from './types';

const STORAGE_KEY = 'windeath44_settings';

function loadSettings(): SettingsState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(stored) };
  } catch {
    return defaultSettings;
  }
}

function saveSettings(s: SettingsState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export function useSettingsScript() {
  const [settings, setSettings] = useState<SettingsState>(loadSettings);
  const [isLoading, setIsLoading] = useState(false);

  const updateSetting = useCallback(<K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      saveSettings(next);
      return next;
    });
  }, []);

  const toggleSetting = useCallback((key: keyof SettingsState) => {
    setSettings(prev => {
      const next = { ...prev, [key]: !prev[key] };
      saveSettings(next);
      return next;
    });
  }, []);

  const checkLoginStatus = useCallback(() => !!getCookie('access_token'), []);

  const handlers = useMemo<HandlerRegistry>(() => ({
    onScreenRatioChange: (value: unknown) => updateSetting('screenRatio', value as SettingsState['screenRatio']),
    onSeoriScaleChange: (value: unknown) => updateSetting('seoriScale', value as number),
    onBootNotificationToggle: () => toggleSetting('showBootNotification'),
    onDeleteAccount: async () => {
      if (!checkLoginStatus()) {
        alert('게스트는 탈퇴 기능을 이용할 수 없습니다.\n로그인 후 사용 가능합니다.');
        return;
      }

      let userId: string;
      try {
        const user = await fetchUser();
        userId = user.userId;
      } catch {
        alert('사용자 정보를 불러오는 중입니다.\n잠시 후 다시 시도해주세요.');
        return;
      }

      if (!window.confirm('정말로 계정을 탈퇴하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) return;

      setIsLoading(true);
      try {
        await deleteAccount(userId);
        deleteCookie('access_token');
        localStorage.removeItem('isLogIned');
        sessionStorage.setItem('hasBootedSession', 'false');
        alert('계정이 성공적으로 탈퇴되었습니다.');
        window.location.reload();
      } catch (err) {
        alert(`계정 탈퇴 중 오류가 발생했습니다: ${err instanceof Error ? err.message : '알 수 없는 오류'}`);
      } finally {
        setIsLoading(false);
      }
    },
  }), [updateSetting, toggleSetting, checkLoginStatus]);

  const data = useMemo(() => ({
    _screenRatio: settings.screenRatio,
    _seoriScale: settings.seoriScale,
    _showBootNotification: settings.showBootNotification,
    _isLoading: isLoading,
    _isLoggedIn: checkLoginStatus(),
  }), [settings, isLoading, checkLoginStatus]);

  return { handlers, data };
}
