import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';
import listPage from './Pages/list.pdui.json';
import detailPage from './Pages/detail.pdui.json';

export type NotificationView = 'list' | 'detail';

export const notificationViewConfig: ViewManagerConfig<NotificationView> = {
  views: [
    { name: 'list', pduiDocument: PduiParser.parse(JSON.stringify(listPage)) },
    { name: 'detail', pduiDocument: PduiParser.parse(JSON.stringify(detailPage)) },
  ],
  initialView: 'list',
};
