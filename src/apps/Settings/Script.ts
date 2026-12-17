import { useMemo, useState } from 'react';
import { useKernel } from '@windeath44/core/react';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import { logout } from '../../services/api/auth';
import { isLocalMode } from '../../services/api/config';
import { describeApiError } from '../../services/api/errors';
import { deleteAccount } from '../../services/api/user';
import { useSession } from '../../services/auth/session';
import { useDialog } from '../../services/dialog/dialog';
import { clearLocalData } from '../../services/localData';
import { updateSettings, useSettings, type SettingsState } from '../../services/settings/settings';

export interface SettingsModel {
  settings: SettingsState;
  update: (patch: Partial<SettingsState>) => void;
  isLoggedIn: boolean;
  isLocalMode: boolean;
  busy: boolean;
  leave: () => void;
  resetLocalData: () => void;
}

export function useSettingsScript() {
  const kernel = useKernel();
  const dialog = useDialog();
  const settings = useSettings();
  const { isLoggedIn, user } = useSession();
  const [busy, setBusy] = useState(false);

  const leave = async () => {
    if (!user) return;
    const confirmed = await dialog.confirm({
      title: '회원 탈퇴',
      text: '정말로 계정을 탈퇴하시겠습니까?\n이 작업은 되돌릴 수 없습니다.',
      confirmLabel: '탈퇴',
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      await deleteAccount(user.userId);
      kernel.bus.publish('auth:logout', 0, {});
      dialog.alert('계정이 탈퇴되었습니다.');
    } catch (e) {
      dialog.alert(describeApiError(e, '계정을 탈퇴하지 못했습니다. 잠시 후 다시 시도해주세요.'));
      setBusy(false);
    }
  };

  const resetLocalData = async () => {
    const confirmed = await dialog.confirm({
      title: '로컬 데이터 초기화',
      text: '이 브라우저에 저장된 계정과 추모관 데이터를 모두 지우고 처음 상태로 되돌립니다.\n되돌릴 수 없습니다.',
      confirmLabel: '초기화',
    });
    if (!confirmed) return;
    await logout().catch(() => undefined);
    clearLocalData();
    window.location.reload();
  };

  const handlers = useMemo<HandlerRegistry>(() => ({}), []);
  const model: SettingsModel = {
    settings, update: updateSettings, isLoggedIn, isLocalMode, busy, leave, resetLocalData,
  };
  return { handlers, data: { settingsModel: model } };
}
