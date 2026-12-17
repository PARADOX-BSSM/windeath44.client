import { useCallback, useEffect, useRef } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useKernel, useMarkReady } from '@windeath44/core/react';
import { useNotifications } from '@windeath44/core/notifications';
import { useWindowManager } from '@windeath44/core/window';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import { logout } from '../../services/api/auth';
import { getCookie } from '../../services/api/cookie';
import { fetchUser, type UserData } from '../../services/api/user';
import type { SessionState } from '../../services/auth/session';
import { isMobileScreen } from '../../services/device/mobile';
import { centerWindow } from '../../services/window/placement';
import './Widgets';
import { authViewConfig, type AuthView } from './Views';
import { useAuthScript } from './Script';

const PACKAGE_ID = 'service.authorization';
const ICON = '/assets/apps/user.svg';

export const appManifest = {
  id: PACKAGE_ID,
  name: 'Authorization',
  displayName: '인증',
  version: '0.1.0',
  kind: 'service' as const,
  renderMode: 'hidden' as const,
  singleton: true,
  autoStart: true,
  priority: 'critical' as const,
  icon: ICON,
  showOnDesktop: false,
  showInMenu: false,
  get component() { return AuthorizationService; },
};

export { AuthorizationService as Authorization };

interface AuthWindowProps {
  savedUser: UserData | null;
  onEnter: (user: UserData | null) => void;
}

function AuthWindow({ savedUser, onEnter }: AuthWindowProps) {
  const vm = useViewManager<AuthView>();
  const { handlers, data } = useAuthScript(savedUser, onEnter);
  const doc = vm.currentViewDef.pduiDocument;
  return doc ? <PduiRenderer document={doc} handlers={handlers} data={data} /> : null;
}

const hasSavedLogin = () => !!(getCookie('access_token') || getCookie('refreshToken'));

export function AuthorizationService({ pid }: { pid?: number }) {
  const kernel = useKernel();
  const markReady = useMarkReady();
  const notifications = useNotifications();
  const wm = useWindowManager();
  const latest = useRef({ wm, notifications });
  latest.current = { wm, notifications };
  const session = useRef<SessionState>({ isLoggedIn: false, user: null, locked: true });

  const setSession = useCallback((next: SessionState) => {
    session.current = next;
    kernel.bus.publish('auth:state', 0, next);
  }, [kernel]);

  const openAuthWindow = useCallback((savedUser: UserData | null, closable: boolean, view: AuthView = 'login') => {
    const { open, close, focus, restore, findByPackageId } = latest.current.wm;
    const existing = findByPackageId(PACKAGE_ID);
    if (existing) {
      if (existing.status === 'minimized') restore(existing.id);
      else focus(existing.id);
      return;
    }
    const windowId = open({
      pid: pid ?? 0,
      packageId: PACKAGE_ID,
      title: '로그인',
      icon: ICON,
      ...centerWindow({ width: 800, height: 508 }),
      resizable: false,
      closable,
      children: (
        <ViewManagerProvider config={{ ...authViewConfig, initialView: savedUser ? 'profileSelect' : view }}>
          <AuthWindow
            savedUser={savedUser}
            onEnter={(user) => {
              close(windowId);
              if (pid) markReady(pid);
              setSession({ isLoggedIn: user !== null, user, locked: false });
              latest.current.notifications.show({
                title: user ? `${user.name}님, 환영합니다` : '손님으로 입장했습니다',
                body: user ? '편안한 시간 보내세요.' : '추모글과 절은 로그인 후 남길 수 있습니다.',
                icon: ICON,
                type: 'info',
                duration: 5000,
              });
            }}
          />
        </ViewManagerProvider>
      ),
    });
  }, [pid, markReady, setSession]);

  /** 모바일에는 잠금 화면이 없다. 첫 화면을 바로 열고 로그인은 원할 때 한다. */
  const enterMobile = useCallback((user: UserData | null) => {
    if (pid) markReady(pid);
    setSession({ isLoggedIn: user !== null, user, locked: false });
  }, [pid, markReady, setSession]);

  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const savedUser = hasSavedLogin() ? fetchUser().catch(() => null) : Promise.resolve(null);
    void savedUser.then((user) => {
      if (isMobileScreen()) enterMobile(user);
      else openAuthWindow(user, false);
    });
  }, [openAuthWindow, enterMobile]);

  useEffect(() => {
    const { bus } = kernel;
    const tokens = [
      bus.subscribe('auth:request-state', () => { bus.publish('auth:state', 0, session.current); }),

      // 손님으로 둘러보다가 로그인 창을 여는 경우. 바탕화면은 그대로 두고, 창을 닫을 수 있다.
      bus.subscribe('auth:show', (event) => {
        const { view } = event.payload as { view?: AuthView };
        openAuthWindow(null, true, view);
      }),

      bus.subscribe('auth:logout', async () => {
        // 세션이 이미 만료됐어도 로그인 화면으로는 돌아가야 한다.
        await logout().catch(() => undefined);
        if (isMobileScreen()) {
          enterMobile(null);
          return;
        }
        setSession({ isLoggedIn: false, user: null, locked: true });
        openAuthWindow(null, false);
      }),

      // 이름·프로필이 바뀌면 다른 앱이 최신 정보를 받도록 다시 알린다.
      bus.subscribe('auth:refresh', async () => {
        const user = await fetchUser().catch(() => null);
        if (user) setSession({ ...session.current, isLoggedIn: true, user });
      }),
    ];
    return () => { tokens.forEach((token) => bus.unsubscribe(token)); };
  }, [kernel, openAuthWindow, enterMobile, setSession]);

  return null;
}
