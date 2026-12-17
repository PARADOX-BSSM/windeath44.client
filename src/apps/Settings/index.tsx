import { useEffect } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import './Widgets';
import { useSettingsScript } from './Script';
import { settingsViewConfig } from './Views';

const doc = settingsViewConfig.views[0].pduiDocument!;

export const appManifest = {
  id: 'app.settings',
  name: 'Settings',
  displayName: '설정',
  version: '1.0.0',
  kind: 'app' as const,
  singleton: true,
  icon: '/assets/apps/settings.svg',
  priority: 'normal' as const,
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 420, height: 540 },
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
