import { useEffect } from 'react';
import { useNotifications } from '@windeath44/core/notifications';

interface BackgroundTasksProps {
  pid: number;
}

export function BackgroundTasks({ pid }: BackgroundTasksProps) {
  const { show: showNotification } = useNotifications();

  useEffect(() => {
    // 주기적인 백그라운드 작업
    const interval = setInterval(() => {
      // TODO: 서버에서 알림 polling
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // 알림 헬퍼 함수들을 전역으로 노출
  useEffect(() => {
    (window as any).showDesktopNotification = (title: string, body?: string) => {
      showNotification({
        type: 'info',
        title,
        body,
        duration: 4000,
      });
    };
  }, [showNotification]);

  return null; // 백그라운드 앱은 UI 없음
}
