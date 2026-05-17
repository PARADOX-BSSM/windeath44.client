import { useEffect, useCallback, useRef } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import { registerCustomWidgets } from '../../widgets';
import './Widgets';
import { notificationViewConfig, type NotificationView } from './Views';
import { useNotificationScript } from './Script';

registerCustomWidgets();

export const appManifest = {
  id: 'app.notification',
  name: 'Notification',
  displayName: '공지사항',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'window' as const,
  singleton: true,
  autoStart: true,
  priority: 'high' as const,
  icon: '/assets/apps/default.svg',
  showOnDesktop: false,
  showInMenu: false,
  windowSize: { width: 500, height: 400 },
  windowPosition: { x: 200, y: 120 },
  get component() { return NotificationService; },
};

function NotificationWindow() {
  const vm = useViewManager<NotificationView>();
  const { handlers, data } = useNotificationScript();
  const doc = vm.currentViewDef.pduiDocument;
  if (!doc) return null;
  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export function NotificationService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const { open: openWindow, close, focus, restore, findByPackageId } = useWindowManager();
  const openedRef = useRef(false);

  const openNotificationWindow = useCallback(() => {
    const existing = findByPackageId('app.notification');
    if (existing) {
      if (existing.status === 'minimized') restore(existing.id);
      else focus(existing.id);
      return;
    }

    openWindow({
      pid: pid ?? 0,
      packageId: 'app.notification',
      title: '공지사항',
      icon: '/assets/apps/default.svg',
      initialSize: { width: 500, height: 400 },
      initialPosition: { x: 200, y: 120 },
      children: (
        <ViewManagerProvider config={notificationViewConfig}>
          <NotificationWindow />
        </ViewManagerProvider>
      ),
    });
  }, [pid, openWindow, close, focus, restore, findByPackageId]);

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    openNotificationWindow();
    if (pid) markReady(pid);
  }, []);

  // 이벤트 버스로 공지사항 창 열기/닫기 지원
  useEffect(() => {
    if (!pid) return;
    const openToken = kernel.bus.subscribe('notification:show', () => {
      openNotificationWindow();
    });
    const closeToken = kernel.bus.subscribe('notification:hide', () => {
      const existing = findByPackageId('app.notification');
      if (existing) close(existing.id);
    });
    return () => {
      kernel.bus.unsubscribe(openToken);
      kernel.bus.unsubscribe(closeToken);
    };
  }, [pid, kernel, openNotificationWindow, close, findByPackageId]);

  return null;
}

export { NotificationService as Notification };
