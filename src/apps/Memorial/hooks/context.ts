import { useCallback, useEffect, useMemo, useState } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useViewManager } from '@windeath44/core/router';
import { useSession, type Session } from '../../../services/auth/session';
import { useRequireLogin } from '../../../services/auth/useRequireLogin';
import { useDialog, type Dialog } from '../../../services/dialog/dialog';
import { useBackHandler } from '../../../services/window/backStack';
import { useLaunchApp } from '../../../services/window/launch';
import type { MemorialLocation, MemorialView } from '../Views';

const CHANGED = 'memorial:changed';

export interface Navigation {
  location: MemorialLocation;
  canGoBack: boolean;
  go: (location: MemorialLocation) => void;
  back: () => void;
  /** 해당 화면이 나올 때까지 되돌아간다. */
  backTo: (view: MemorialView) => void;
}

/** 화면마다 필요한 대상(id)이 달라서, 화면 이름과 함께 묶어 되돌아갈 위치를 쌓는다. */
export function useNavigation(initial: MemorialLocation): Navigation {
  const vm = useViewManager<MemorialView>();
  const [stack, setStack] = useState([initial]);
  const location = stack[stack.length - 1];

  const go = useCallback((next: MemorialLocation) => {
    setStack((prev) => [...prev, next]);
    vm.navigate(next.view, { replace: true });
  }, [vm]);

  const back = useCallback(() => {
    if (stack.length < 2) return;
    setStack(stack.slice(0, -1));
    vm.navigate(stack[stack.length - 2].view, { replace: true });
  }, [stack, vm]);

  useBackHandler(stack.length - 1, back);

  const backTo = useCallback((view: MemorialView) => {
    const index = stack.map((item) => item.view).lastIndexOf(view);
    if (index < 0) return;
    setStack(stack.slice(0, index + 1));
    vm.navigate(view, { replace: true });
  }, [stack, vm]);

  return useMemo(
    () => ({ location, canGoBack: stack.length > 1, go, back, backTo }),
    [location, stack.length, go, back, backTo],
  );
}

export interface MemorialContext {
  nav: Navigation;
  session: Session;
  dialog: Dialog;
  /** 추모관 데이터가 바뀔 때마다 커지는 값. 열려 있는 모든 추모관 창이 함께 새로 고친다. */
  revision: number;
  notifyChanged: () => void;
  openWindow: (title: string, location: MemorialLocation) => void;
  requireLogin: () => boolean;
}

export function useMemorialContext(initial: MemorialLocation): MemorialContext {
  const kernel = useKernel();
  const launchApp = useLaunchApp();
  const nav = useNavigation(initial);
  const session = useSession();
  const dialog = useDialog();
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const token = kernel.bus.subscribe(CHANGED, () => setRevision((n) => n + 1));
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  const notifyChanged = useCallback(() => { kernel.bus.publish(CHANGED, 0, {}); }, [kernel]);

  const openWindow = useCallback((title: string, location: MemorialLocation) => {
    launchApp({ appId: 'app.memorial', title, args: { ...location } });
  }, [launchApp]);

  const requireLogin = useRequireLogin(session.isLoggedIn);

  return { nav, session, dialog, revision, notifyChanged, openWindow, requireLogin };
}
