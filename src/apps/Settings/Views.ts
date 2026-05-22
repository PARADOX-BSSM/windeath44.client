import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';
import settingsPage from './Pages/settings.pdui.json';

export type SettingsView = 'settings';

const p = (src: unknown) => PduiParser.parse(JSON.stringify(src));

export const settingsViewConfig: ViewManagerConfig<SettingsView> = {
  views: [
    { name: 'settings', pduiDocument: p(settingsPage) },
  ],
  initialView: 'settings',
};
