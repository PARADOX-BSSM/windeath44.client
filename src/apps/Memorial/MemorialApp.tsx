import { useState, useEffect } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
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
  const [view, setView] = useState<View>(initialView ?? 'menu');
  const wm = useWindowManager();
  const { handlers, data } = useMemorialScript(view, setView, wm, () => {}, initialMemorialId ?? 0, initialCharacterId ?? 0);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  const doc = viewDocs[view] ?? viewDocs.menu;

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}

export { MemorialApp as MemorialSubWindow };