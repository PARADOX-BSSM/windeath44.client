import { useState, useEffect, useCallback } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import './Widgets';
import { viewDocs } from './Views';
import type { View } from './Views';
import { useMemorialScript } from './Script';

interface MemorialAppProps {
  pid?: number;
  initialView?: View;
  initialMemorialId?: number;
  initialCharacterId?: number;
}

export function MemorialApp({ pid, initialView, initialMemorialId, initialCharacterId }: MemorialAppProps) {
  const markReady = useMarkReady();
  const kernel = useKernel();
  const [view, setView] = useState<View>(initialView ?? 'menu');
  const wm = useWindowManager();

  const alert = useCallback((text: string) => {
    kernel.bus.publish('alert:show', 0, { text, icon: '/assets/apps/black_stone.svg' });
  }, [kernel]);

  const { handlers, data } = useMemorialScript(view, setView, wm, () => {}, alert, initialMemorialId ?? 0, initialCharacterId ?? 0);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  const doc = viewDocs[view] ?? viewDocs.menu;

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export { MemorialApp as MemorialSubWindow };
