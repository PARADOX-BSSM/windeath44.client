import { useCallback, useEffect, useMemo, useState } from 'react';
import { useViewManager } from '@windeath44/core/router';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import { fetchPublicNotifications, type NotificationData } from '../../services/api/notification';
import type { NotificationView } from './Views';

export interface NotificationModel {
  items: NotificationData[];
  selected: NotificationData | null;
  status: 'loading' | 'ready' | 'error';
  select: (item: NotificationData) => void;
  goList: () => void;
  reload: () => void;
}

export function useNotificationScript() {
  const vm = useViewManager<NotificationView>();
  const [items, setItems] = useState<NotificationData[]>([]);
  const [selected, setSelected] = useState<NotificationData | null>(null);
  const [status, setStatus] = useState<NotificationModel['status']>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    setStatus('loading');
    fetchPublicNotifications().then(
      (response) => {
        if (!mounted) return;
        setItems((response.data ?? []).filter((item) => item.is_open));
        setStatus('ready');
      },
      () => { if (mounted) setStatus('error'); },
    );
    return () => { mounted = false; };
  }, [attempt]);

  const select = useCallback((item: NotificationData) => { setSelected(item); vm.navigate('detail'); }, [vm]);
  const goList = useCallback(() => { vm.navigate('list'); }, [vm]);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const handlers = useMemo<HandlerRegistry>(() => ({ goList }), [goList]);
  const notification: NotificationModel = { items, selected, status, select, goList, reload };
  return { handlers, data: { notification } };
}
