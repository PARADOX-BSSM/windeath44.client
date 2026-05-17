import { useState, useCallback, useEffect, useMemo } from 'react';
import { fetchPublicNotifications, type NotificationData } from '../../services/api/notification';
import { DEFAULT_NOTIFICATIONS } from '../../data/notifications';
import { useViewManager } from '@windeath44/core/router';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import type { NotificationView } from './Views';

export function useNotificationScript() {
  const vm = useViewManager<NotificationView>();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [loading, setLoading] = useState(true);

  // 공지사항 데이터 로드
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await fetchPublicNotifications();
        if (mounted && response.data) {
          setNotifications(response.data.filter((n) => n.is_open));
        }
      } catch {
        if (mounted) {
          const defaults: NotificationData[] = DEFAULT_NOTIFICATIONS.map((item, index) => ({
            notification_id: Date.now() + index,
            writer_id: 'system',
            title: item.title,
            content: item.content,
            is_open: true,
            is_image: item.is_image,
            end_date: new Date().toISOString(),
            created_at: item.created_at,
            updated_at: new Date().toISOString(),
          }));
          setNotifications(defaults);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const goList = useCallback(() => {
    vm.navigate('list');
    setSelectedIndex(-1);
  }, [vm]);

  const selectItem = useCallback((index: unknown) => {
    setSelectedIndex(index as number);
    vm.navigate('detail');
  }, [vm]);

  const handlers = useMemo<HandlerRegistry>(() => ({
    goList,
    selectItem,
  }), [goList, selectItem]);

  const data = useMemo(() => ({
    notifications,
    selectedIndex,
    loading,
  }), [notifications, selectedIndex, loading]);

  return { handlers, data };
}
