import { useCallback, useState } from 'react';
import { useWindowManager } from '@windeath44/core/window';
import { useKernel } from '@windeath44/core/react';
import { useSession } from '../../services/auth/session';
import { useDialog } from '../../services/dialog/dialog';

export function useTaskbarScript() {
  const { windows, focusedId, restore, focus, minimize } = useWindowManager();
  const kernel = useKernel();
  const dialog = useDialog();
  const { isLoggedIn, user } = useSession();
  const [startOpen, setStartOpen] = useState(false);
  const [isShutdown, setIsShutdown] = useState(false);

  const visibleWindows = windows.filter((win) => {
    const proc = kernel.processManager.get(win.pid);
    return proc && proc.status !== 'loading' && proc.status !== 'killed';
  });

  const closeStart = useCallback(() => setStartOpen(false), []);
  const toggleAuth = () => { kernel.bus.publish(isLoggedIn ? 'auth:logout' : 'auth:show', 0, {}); };
  const shutdown = async () => {
    const confirmed = await dialog.confirm({ title: '시스템 종료', text: '열려 있는 창을 모두 닫고 종료할까요?', confirmLabel: '종료' });
    if (confirmed) setIsShutdown(true);
  };

  return {
    visibleWindows, focusedId, restore, focus, minimize, startOpen, setStartOpen, closeStart,
    isLoggedIn, userLabel: user ? user.name : '손님', toggleAuth, shutdown, isShutdown,
  };
}
