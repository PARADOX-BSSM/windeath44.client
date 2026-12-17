import { useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useDialog } from '../dialog/dialog';

/** 로그인하지 않았으면 안내하고 false를 돌려준다. */
export function useRequireLogin(isLoggedIn: boolean): () => boolean {
  const kernel = useKernel();
  const dialog = useDialog();
  return useCallback(() => {
    if (isLoggedIn) return true;
    void dialog.confirm({ text: '로그인 후 이용할 수 있습니다.\n로그인할까요?', confirmLabel: '로그인' })
      .then((confirmed) => { if (confirmed) kernel.bus.publish('auth:show', 0, {}); });
    return false;
  }, [isLoggedIn, dialog, kernel]);
}
