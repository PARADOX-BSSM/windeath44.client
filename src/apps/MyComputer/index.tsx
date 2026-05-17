import { useEffect } from 'react';
import { PduiParser, PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { registerMyComputerWidgets } from './Widgets';
import { useMyComputerScript } from './Script';
import mainPage from './Pages/main.pdui.json';

registerMyComputerWidgets();

const doc = PduiParser.parse(JSON.stringify(mainPage));

export const appManifest = {
  id: 'app.my-computer',
  name: 'MyComputer',
  displayName: '내 컴퓨터',
  version: '1.0.0',
  kind: 'app' as const,
  singleton: true,
  icon: '/assets/apps/my-computer.svg',
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 562 },
  windowPosition: { x: 100, y: 60 },
  get component() { return MyComputer; },
};

export function MyComputer({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const { handlers, data } = useMyComputerScript();

  useEffect(() => { if (pid) markReady(pid); }, [pid, markReady]);

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}
