import { useEffect } from 'react';
import { useMarkReady } from '@windeath44/core/react';
import { useAlertScript } from './Script';

export const appManifest = {
  id: 'service.alert',
  name: 'Alert',
  displayName: '경고',
  version: '0.1.0',
  kind: 'service' as const,
  renderMode: 'hidden' as const,
  singleton: true,
  autoStart: true,
  priority: 'high' as const,
  icon: '/assets/apps/black_stone.svg',
  showOnDesktop: false,
  showInMenu: false,
  windowSize: { width: 400, height: 220 },
  windowPosition: { x: 240, y: 180 },
  get component() { return AlertService; },
};

export { AlertService as Alert };

export function AlertService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  useAlertScript(pid);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  return null;
}
