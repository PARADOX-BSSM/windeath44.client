import { useCallback, useRef, useState } from 'react';
import { describeApiError } from '../../../services/api/errors';
import type { Dialog } from '../../../services/dialog/dialog';

/** 처리 중에는 다시 눌러도 무시하고, 실패하면 대화상자로 알린다. 성공 여부를 돌려준다. */
export function useSubmit(dialog: Dialog) {
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const submit = useCallback(async (action: () => Promise<unknown>, fallback: string): Promise<boolean> => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    try {
      await action();
      return true;
    } catch (error) {
      dialog.alert(describeApiError(error, fallback));
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [dialog]);

  return { busy, submit };
}
