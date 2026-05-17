import { useEffect, useMemo } from 'react';
import { PduiParser, PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { registerSettingsWidgets } from './Widgets';
import { useSettingsScript } from './Script';
import settingsPdui from './Settings.pdui.json';

registerSettingsWidgets();

const doc = PduiParser.parse(JSON.stringify(settingsPdui));

export const appManifest = {
  id: 'app.settings',
  name: 'settings',
  displayName: '설정',
  version: '1.0.0',
  kind: 'app' as const,
  icon: '/assets/apps/settings.svg',
  priority: 'normal' as const,
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 400, height: 500 },
  windowPosition: { x: 100, y: 100 },
  get component() { return Settings; },
};

export function Settings({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const { handlers, data } = useSettingsScript();

  useEffect(() => { if (pid) markReady(pid); }, [pid, markReady]);

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export default Settings;
