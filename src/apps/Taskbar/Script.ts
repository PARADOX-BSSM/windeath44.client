import { useState } from 'react';
import { useWindowManager } from '@windeath44/core/window';
import { useKernel } from '@windeath44/core/react';

export function useTaskbarScript() {
  const { windows, focusedId, restore, focus } = useWindowManager();
  const kernel = useKernel();
  const [startOpen, setStartOpen] = useState(false);

  const visibleWindows = windows.filter((win) => {
    const proc = kernel.processManager.get(win.pid);
    return proc && proc.status !== 'loading' && proc.status !== 'killed';
  });

  return { visibleWindows, focusedId, restore, focus, startOpen, setStartOpen };
}
