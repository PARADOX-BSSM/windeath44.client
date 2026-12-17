import { DEFAULT_NOTIFICATIONS } from '../../../data/notifications';
import { route } from '../http';

export const notificationRoutes = [
  route('GET', '/notifications/public', () => ({
    message: 'find public notifications',
    data: DEFAULT_NOTIFICATIONS.map((item, index) => ({
      notification_id: index + 1,
      writer_id: 'official-windeath44',
      title: item.title,
      content: item.content,
      is_open: true,
      is_image: item.is_image,
      end_date: item.created_at,
      created_at: item.created_at,
      updated_at: item.created_at,
    })),
  })),
];
