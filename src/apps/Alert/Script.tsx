import { useEffect } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { AlertModal } from './Widgets';
import type { AlertPayload } from './Widgets';

export function useAlertScript(pid?: number) {
  const kernel = useKernel();
  const { open: openWindow, close, findByPackageId } = useWindowManager();

  useEffect(() => {
    const token = kernel.bus.subscribe('alert:show', (event) => {
      const payload = event.payload as AlertPayload;
      const existing = findByPackageId('service.alert');
      if (existing) close(existing.id);

      const handleDismiss = () => {
        const win = findByPackageId('service.alert');
        if (win) close(win.id);
      };

      openWindow({
        pid: pid ?? 0,
        packageId: 'service.alert',
        title: '경고',
        icon: payload.icon ?? '/assets/apps/black_stone.svg',
        initialSize: { width: 400, height: 220 },
        initialPosition: { x: 240, y: 180 },
        resizable: false,
        closable: false,
        children: (
          <AlertModal
            text={payload.text}
            icon={payload.icon}
            onConfirm={handleDismiss}
            onCancel={handleDismiss}
          />
        ),
      });
    });

    const dismissToken = kernel.bus.subscribe('alert:dismiss', () => {
      const existing = findByPackageId('service.alert');
      if (existing) close(existing.id);
    });

    return () => {
      kernel.bus.unsubscribe(token);
      kernel.bus.unsubscribe(dismissToken);
    };
  }, [pid, kernel, openWindow, close, findByPackageId]);
}
