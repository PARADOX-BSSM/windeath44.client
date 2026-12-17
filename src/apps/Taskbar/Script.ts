import { useCallback, useState } from 'react';
import { useWindowManager } from '@windeath44/core/window';
import { useKernel } from '@windeath44/core/react';
import { useSession } from '../../services/auth/session';
import { useDialog } from '../../services/dialog/dialog';
import {
  addDesktop, desktopOf, removeDesktop, switchDesktop, useVirtualDesktops,
} from '../../services/window/virtualDesktop';

const DESKTOP_MAX_MESSAGE = '가상 데스크탑은 최대 5개까지 생성할 수 있습니다.\n불필요한 데스크탑을 삭제한 후 다시 시도해주세요.';
const DESKTOP_MIN_MESSAGE = '가상 데스크탑은 최소 1개 이상 존재해야 합니다.';

export function useTaskbarScript() {
  const { windows, focusedId, restore, focus, minimize } = useWindowManager();
  const kernel = useKernel();
  const dialog = useDialog();
  const { isLoggedIn, user } = useSession();
  const [startOpen, setStartOpen] = useState(false);
  const [isShutdown, setIsShutdown] = useState(false);

  const desktops = useVirtualDesktops();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const visibleWindows = windows.filter((win) => {
    const proc = kernel.processManager.get(win.pid);
    return proc && proc.status !== 'loading' && proc.status !== 'killed' && desktopOf(win.id, desktops) === desktops.current;
  });

  const desktopSwitcher = {
    count: desktops.count,
    current: desktops.current,
    open: switcherOpen,
    onToggle: () => setSwitcherOpen((open) => !open),
    onSwitch: switchDesktop,
    onAdd: () => {
      if (addDesktop() === 'max') dialog.alert(DESKTOP_MAX_MESSAGE, '가상 데스크탑');
    },
    onRemove: () => {
      if (removeDesktop() === 'min') dialog.alert(DESKTOP_MIN_MESSAGE, '가상 데스크탑');
    },
  };

  const closeStart = useCallback(() => setStartOpen(false), []);
  const toggleAuth = () => { kernel.bus.publish(isLoggedIn ? 'auth:logout' : 'auth:show', 0, {}); };
  const shutdown = async () => {
    const confirmed = await dialog.confirm({ title: '시스템 종료', text: '열려 있는 창을 모두 닫고 종료할까요?', confirmLabel: '종료' });
    if (confirmed) setIsShutdown(true);
  };

  return {
    visibleWindows, focusedId, restore, focus, minimize, startOpen, setStartOpen, closeStart,
    isLoggedIn, userLabel: user ? user.name : '손님', toggleAuth, shutdown, isShutdown, desktopSwitcher,
  };
}
