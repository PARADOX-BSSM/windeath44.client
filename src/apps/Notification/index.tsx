import { useEffect } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import './Widgets';
import { notificationViewConfig, type NotificationView } from './Views';
import { useNotificationScript } from './Script';

export const appManifest = {
  id: 'app.notification',
  name: 'Notification',
  displayName: '공지사항',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'window' as const,
  singleton: true,
  // 로그인 화면을 지난 뒤 자동으로 열린다. 설정의 "부팅 시 알림 표시"로 끌 수 있다.
  autoStart: true,
  priority: 'normal' as const,
  icon: '/assets/system/icon-big-file.png',
  showOnDesktop: false,
  showInMenu: true,
  windowSize: { width: 560, height: 440 },
  windowPosition: { x: 200, y: 90 },
  get component() { return Notification; },
};

export function Notification({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  useEffect(() => { if (pid) markReady(pid); }, [pid, markReady]);

  return (
    <ViewManagerProvider config={notificationViewConfig}>
      <NotificationWindow />
    </ViewManagerProvider>
  );
}

function NotificationWindow() {
  const vm = useViewManager<NotificationView>();
  const { handlers, data } = useNotificationScript();
  const doc = vm.currentViewDef.pduiDocument;
  return doc ? <PduiRenderer document={doc} handlers={handlers} data={data} /> : null;
}
