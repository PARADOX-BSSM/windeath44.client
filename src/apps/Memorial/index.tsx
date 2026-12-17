import { useEffect, useMemo } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import './Widgets';
import { memorialViewConfig, parseLaunchArgs, type MemorialLocation, type MemorialView } from './Views';
import { useMemorialScript } from './Script';

export const appManifest = {
  id: 'app.memorial',
  name: 'Memorial',
  displayName: '추모관',
  version: '0.1.0',
  kind: 'app' as const,
  singleton: false,
  autoStart: false,
  priority: 'normal' as const,
  icon: '/assets/apps/memorial.svg',
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 562 },
  windowPosition: { x: 100, y: 60 },
  get component() { return Memorial; },
};

/** launchArgs 없이 실행하면 메뉴를, `app:launch`로 화면을 지정하면 그 화면을 바로 연다. */
export function Memorial({ pid, launchArgs }: { pid?: number; launchArgs?: Record<string, unknown> }) {
  const markReady = useMarkReady();
  const initial = useMemo(() => parseLaunchArgs(launchArgs), [launchArgs]);
  const config = useMemo(() => ({ ...memorialViewConfig, initialView: initial.view }), [initial]);

  useEffect(() => { if (pid) markReady(pid); }, [pid, markReady]);

  return (
    <ViewManagerProvider config={config}>
      <MemorialWindow initial={initial} />
    </ViewManagerProvider>
  );
}

function MemorialWindow({ initial }: { initial: MemorialLocation }) {
  const vm = useViewManager<MemorialView>();
  const { handlers, data } = useMemorialScript(initial);
  const doc = vm.currentViewDef.pduiDocument;
  return doc ? <PduiRenderer document={doc} handlers={handlers} data={data} /> : null;
}
