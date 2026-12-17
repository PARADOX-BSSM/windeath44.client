import { useMemo } from 'react';
import { useKernel } from '@windeath44/core/react';

/** `alert:show`의 내용. Alert 서비스가 창으로 보여준다. */
export interface DialogRequest {
  text: string;
  title?: string;
  icon?: string;
  confirmLabel?: string;
  /** 있으면 취소 버튼을 함께 보여준다. */
  cancelLabel?: string;
  onClose?: (confirmed: boolean) => void;
}

export interface Dialog {
  alert(text: string, title?: string): void;
  confirm(request: Pick<DialogRequest, 'text' | 'title' | 'confirmLabel'>): Promise<boolean>;
}

export function useDialog(): Dialog {
  const kernel = useKernel();
  return useMemo(() => ({
    alert: (text, title) => { kernel.bus.publish('alert:show', 0, { text, title }); },
    confirm: (request) => new Promise((resolve) => {
      kernel.bus.publish('alert:show', 0, { ...request, cancelLabel: '취소', onClose: resolve });
    }),
  }), [kernel]);
}
