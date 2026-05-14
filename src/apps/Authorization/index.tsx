import { useEffect, useState, useCallback, useRef } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { useKernel } from '@windeath44/core/react';
import { deleteCookie, getCookie } from '../../services/api/cookie';
import './Widgets';
import { viewDocs } from './Views';
import { useAuthScript } from './Script';

type View = 'login' | 'signup' | 'findId' | 'findPassword';

const STORAGE_KEY = 'isLoggedIn';

export function isLoggedIn(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

export function setLoggedIn(v: boolean) {
  localStorage.setItem(STORAGE_KEY, v ? 'true' : 'false');
}

export function logout() {
  deleteCookie('access_token');
  localStorage.removeItem(STORAGE_KEY);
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

function AuthWindow({ onAuthSuccess }: { onAuthSuccess: () => void }) {
  const [view, setView] = useState<View>('login');
  const { handlers, data } = useAuthScript(view, (v) => setView(v as View), onAuthSuccess);
  return <PduiRenderer document={viewDocs[view]} handlers={handlers} data={data} />;
}

export function AuthorizationService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const { open: openWindow, close, focus, restore, findByPackageId } = useWindowManager();

  const openAuthWindow = useCallback(() => {
    const existing = findByPackageId('service.authorization');
    if (existing) {
      if (existing.status === 'minimized') restore(existing.id);
      else focus(existing.id);
      return;
    }
    openWindow({
      pid: pid ?? 0,
      packageId: 'service.authorization',
      title: '인증',
      icon: '/assets/apps/user.svg',
      initialSize: { width: 800, height: 508 },
      initialPosition: { x: 240, y: 120 },
      resizable: false,
      closable: false,
      children: <AuthWindow onAuthSuccess={() => {
        const win = findByPackageId('service.authorization');
        if (win) close(win.id);
        if (pid) markReady(pid);
      }} />,
    });
  }, [pid, openWindow, close, focus, restore, findByPackageId, markReady]);

  const openedRef = useRef(false);
  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    console.log('[Auth] openAuthWindow called, pid:', pid);
    openAuthWindow();
  }, []);

  useEffect(() => {
    if (!pid) return;
    const token = kernel.bus.subscribe('auth:logout', () => {
      logout();
      openedRef.current = false;
      openAuthWindow();
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [pid, kernel, openAuthWindow]);

  return null;
}
