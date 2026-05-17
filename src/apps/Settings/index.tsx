import { useMemo, useEffect, type ComponentType } from 'react';
import { PduiParser, PduiRenderer, defaultRegistry } from '@windeath44/core/pdui';
import { SettingsProvider, useSettings } from './context';
import { useDeleteAccount, useUserInfo } from './hooks';
import { getCookie } from '../../services/api/cookie';
import { registerSettingsWidgets } from './Widgets';

// PDUI 문서 로드
import settingsPdui from './Settings.pdui.json';

interface SettingsProps {
  pid?: number;
}

const SettingsInner: ComponentType<SettingsProps> = ({ pid }) => {
  // 위젯 등록
  useEffect(() => {
    registerSettingsWidgets();
  }, []);
  const { settings, updateSetting, toggleSetting } = useSettings();
  const { deleteUserAccount, isLoading, error } = useDeleteAccount();
  const { userInfo, checkLoginStatus, loadUserInfo } = useUserInfo();

  // PDUI 문서 파싱
  const doc = useMemo(() => PduiParser.parse(JSON.stringify(settingsPdui)), []);

  // 사용자 정보 로드
  useEffect(() => {
    loadUserInfo();
  }, []);

  // 핸들러 정의
  const handlers = useMemo(() => ({
    onScreenRatioChange: (value: string) => {
      updateSetting('screenRatio', value as any);
    },
    onSeoriScaleChange: (value: number) => {
      updateSetting('seoriScale', value);
    },
    onBootNotificationToggle: () => {
      toggleSetting('showBootNotification');
    },
    onDeleteAccount: async () => {
      const isLoggedIn = checkLoginStatus();
      
      if (!isLoggedIn) {
        alert('게스트는 탈퇴 기능을 이용할 수 없습니다.\n로그인 후 사용 가능합니다.');
        return;
      }

      if (!userInfo?.userId) {
        alert('사용자 정보를 불러오는 중입니다.\n잠시 후 다시 시도해주세요.');
        return;
      }

      const confirmed = window.confirm('정말로 계정을 탈퇴하시겠습니까?\n이 작업은 되돌릴 수 없습니다.');
      if (!confirmed) return;

      const success = await deleteUserAccount(userInfo.userId);
      if (success) {
        alert('계정이 성공적으로 탈퇴되었습니다.');
        window.location.reload();
      } else {
        alert(`계정 탈퇴 중 오류가 발생했습니다: ${error || '알 수 없는 오류'}`);
      }
    },
  }), [settings, updateSetting, toggleSetting, deleteUserAccount, error, userInfo, checkLoginStatus]);

  // PDUI에 전달할 데이터
  const data = useMemo(() => ({
    settings,
    isLoading,
    isLoggedIn: checkLoginStatus(),
  }), [settings, isLoading, checkLoginStatus]);

  return (
    <PduiRenderer
      document={doc}
      handlers={handlers}
      data={data}
    />
  );
};

const Settings: ComponentType<SettingsProps> = ({ pid }) => {
  return (
    <SettingsProvider>
      <SettingsInner pid={pid} />
    </SettingsProvider>
  );
};

export default Settings;

export const appManifest = {
  id: 'app.settings',
  name: 'settings',
  displayName: '설정',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'window' as const,
  icon: '/assets/apps/settings.svg',
  priority: 'normal' as const,
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 400, height: 500 },
  windowPosition: { x: 100, y: 100 },
  component: Settings,
};