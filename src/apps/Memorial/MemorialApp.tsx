import { useEffect, useCallback } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import './Widgets';
import { memorialViewConfig, type MemorialView } from './Views';
import { useMemorialScript } from './Script';

interface MemorialAppProps {
  pid?: number;
  initialView?: MemorialView;
  initialMemorialId?: number;
  initialCharacterId?: number;
}

export function MemorialApp({ pid, initialView, initialMemorialId, initialCharacterId }: MemorialAppProps) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const wm = useWindowManager();
  const vm = useViewManager<MemorialView>();

  const alert = useCallback((text: string) => {
    kernel.bus.publish('alert:show', 0, { text, icon: '/assets/apps/black_stone.svg' });
  }, [kernel]);

  const { handlers, data } = useMemorialScript(wm, () => {}, alert, initialMemorialId ?? 0, initialCharacterId ?? 0);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  const doc = vm.currentViewDef.pduiDocument!;

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export function MemorialAppWithProvider({ pid, initialView, initialMemorialId, initialCharacterId }: MemorialAppProps) {
  const config = initialView ? { ...memorialViewConfig, initialView } : memorialViewConfig;
  
  return (
    <ViewManagerProvider config={config}>
      <MemorialApp 
        pid={pid}
        initialView={initialView}
        initialMemorialId={initialMemorialId}
        initialCharacterId={initialCharacterId}
      />
    </ViewManagerProvider>
  );
}

export { MemorialAppWithProvider as MemorialSubWindow };
