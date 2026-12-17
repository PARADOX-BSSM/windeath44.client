import { useEffect, useRef } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import type { DialogRequest } from '../../services/dialog/dialog';
import { centerWindow } from '../../services/window/placement';
import { AlertModal } from './Widgets';

const DEFAULT_ICON = '/assets/apps/black_stone.svg';

export function useAlertScript(pid?: number) {
  const kernel = useKernel();
  const wm = useWindowManager();
  const wmRef = useRef(wm);
  wmRef.current = wm;

  useEffect(() => {
    const token = kernel.bus.subscribe('alert:show', (event) => {
      const request = event.payload as DialogRequest;
      const icon = request.icon ?? DEFAULT_ICON;
      let closed = false;

      const close = (confirmed: boolean) => {
        if (closed) return;
        closed = true;
        wmRef.current.close(windowId);
        request.onClose?.(confirmed);
      };

      const windowId = wmRef.current.open({
        pid: pid ?? 0,
        packageId: 'service.alert',
        title: request.title ?? '알림',
        icon,
        ...centerWindow({ width: 400, height: 220 }),
        resizable: false,
        closable: false,
        children: (
          <AlertModal
            text={request.text}
            icon={icon}
            confirmLabel={request.confirmLabel ?? '확인'}
            cancelLabel={request.cancelLabel}
            onClose={close}
          />
        ),
      });
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [pid, kernel]);
}
