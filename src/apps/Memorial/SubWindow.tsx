import { useEffect, useCallback } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import './Widgets';
import { memorialViewConfig, type MemorialView } from './Views';
import { useMemorialScript } from './Script';

interface MemorialSubWindowProps {
  pid?: number;
  initialView?: MemorialView;
  initialMemorialId?: number;
  initialCharacterId?: number;
}

/**
 * Sub-window renderer — used as `children` when opening a memorial window.
 * Must be wrapped in a <ViewManagerProvider config={memorialViewConfig}>.
 */
export function MemorialSubWindow({ pid, initialView: _initialView, initialMemorialId, initialCharacterId }: MemorialSubWindowProps) {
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

/**
 * Self-contained sub-window — includes its own ViewManagerProvider.
 * Use this when rendering outside an existing provider context.
 */
export function MemorialSubWindowWithProvider({ pid, initialView, initialMemorialId, initialCharacterId }: MemorialSubWindowProps) {
  const config = initialView ? { ...memorialViewConfig, initialView } : memorialViewConfig;

  return (
    <ViewManagerProvider config={config}>
      <MemorialSubWindow
        pid={pid}
        initialView={initialView}
        initialMemorialId={initialMemorialId}
        initialCharacterId={initialCharacterId}
      />
    </ViewManagerProvider>
  );
}
