import { useEffect, useCallback, useRef } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { useKernel } from '@windeath44/core/react';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import { deleteCookie, getCookie } from '../../services/api/cookie';
import { fetchUser } from '../../services/api/user';
import type { UserData } from '../../services/api/user';
import './Widgets';
import { authViewConfig, type AuthView } from './Views';
import { useAuthScript } from './Script';

const STORAGE_KEY = 'isLoggedIn';

// 내부 전용 - 외부에서 import하지 말 것
function setLoggedInInternal(v: boolean, kernel: { bus: { publish: (topic: string, pid: number, data: unknown) => void } }, user?: UserData | null) {
  localStorage.setItem(STORAGE_KEY, v ? 'true' : 'false');
  kernel.bus.publish('auth:state', 0, { isLoggedIn: v, user });
}

function clearAuthState(kernel: { bus: { publish: (topic: string, pid: number, data: unknown) => void } }) {
  deleteCookie('access_token');
  localStorage.removeItem(STORAGE_KEY);
  kernel.bus.publish('auth:state', 0, { isLoggedIn: false, user: null });
}

export const appManifest = {
  id: 'service.authorization',
  name: 'Authorization',
  displayName: '인증',
  version: '0.1.0',
  kind: 'service' as const,
  renderMode: 'hidden' as const,
  singleton: true,
  autoStart: true,
  priority: 'critical' as const,
  icon: '/assets/apps/user.svg',
  showOnDesktop: false,
  showInMenu: false,
  windowSize: { width: 800, height: 508 },
  windowPosition: { x: 240, y: 120 },
  get component() { return AuthorizationService; },
};

export { AuthorizationService as Authorization };

function AuthWindow({ onAuthSuccess, initialUser }: { onAuthSuccess: () => void; initialUser?: UserData | null }) {
  const vm = useViewManager<AuthView>();
  const kernel = useKernel();
  const handleAuthSuccess = useCallback(() => {
    setLoggedInInternal(true, kernel, initialUser);
    onAuthSuccess();
  }, [kernel, onAuthSuccess, initialUser]);
  const { handlers, data } = useAuthScript(handleAuthSuccess, initialUser);
  const doc = vm.currentViewDef.pduiDocument;
  if (!doc) return null;
  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export function AuthorizationService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const wm = useWindowManager();
  const { open: openWindow, close, focus, restore, findByPackageId } = wm;

  const openAuthWindow = useCallback((user?: UserData | null) => {
    const existing = findByPackageId('service.authorization');
    if (existing) {
      if (existing.status === 'minimized') restore(existing.id);
      else focus(existing.id);
      return;
    }
    const initialView = user ? 'profileSelect' : 'login';
    const config = { ...authViewConfig, initialView, initialData: user };
    openWindow({
      pid: pid ?? 0,
      packageId: 'service.authorization',
      title: '인증',
      icon: '/assets/apps/user.svg',
      initialSize: { width: 800, height: 508 },
      initialPosition: { x: 240, y: 120 },
      resizable: false,
      closable: false,
      children: (
        <ViewManagerProvider config={config}>
          <AuthWindow initialUser={user ?? null} onAuthSuccess={() => {
            const win = findByPackageId('service.authorization');
            if (win) close(win.id);
            if (pid) markReady(pid);
          }} />
        </ViewManagerProvider>
      ),
    });
  }, [pid, openWindow, close, focus, restore, findByPackageId, markReady]);

  const openedRef = useRef(false);
  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;

    const token = getCookie('access_token');
    if (token) {
      fetchUser()
        .then((user) => {
          openAuthWindow(user);
        })
        .catch(() => {
          deleteCookie('access_token');
          localStorage.removeItem(STORAGE_KEY);
          openAuthWindow();
        });
    } else {
      openAuthWindow();
    }
  }, []);

  useEffect(() => {
    if (!pid) return;
    const token = kernel.bus.subscribe('auth:logout', () => {
      clearAuthState(kernel);
      // 모든 열린 창 닫기
      const allWindows = Array.from(wm.getState().windows.keys());
      for (const winId of allWindows) {
        close(winId);
      }
      // 로그인 창 띄우기
      openedRef.current = false;
      openAuthWindow();
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [pid, kernel, openAuthWindow, wm, close]);

  return null;
}
