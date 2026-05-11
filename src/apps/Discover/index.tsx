import { Desktop, DisplayProvider } from '@windeath44/core/shell';
import { useWindowManager, Window } from '@windeath44/core/window';
import { useContextMenu } from '@windeath44/core/context-menu';
import { useKernel } from '@windeath44/core/react';
import { useEffect, useState } from 'react';
import { DesktopIconsManager } from '../DesktopIconsManager';
import type { DesktopIcon } from '../DesktopIconsManager/useDesktopIcons';

export const appManifest = {
  id: 'app.discover',
  name: 'Discover',
  displayName: '바탕화면',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'shell' as const,
  shellRole: 'desktop',
  icon: '/assets/apps/my-computer.svg',
  priority: 'critical' as const,
  autoStart: true,
  get component() { return Discover; },
};

interface DiscoverProps {
  pid: number;
  desktopIcons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
  children?: React.ReactNode;
}

function WindowRenderer() {
  const { windows } = useWindowManager();
  const kernel = useKernel();
  const [, setTick] = useState(0);

  useEffect(() => {
    return kernel.processManager.subscribe(() => setTick(t => t + 1));
  }, [kernel]);

  return (
    <>
      {windows.map((win) => {
        const proc = kernel.processManager.get(win.pid);
        const isLoading = proc?.status === 'loading' && proc?.kind !== 'service';
        return <Window key={win.id} window={win} loading={isLoading} />;
      })}
    </>
  );
}

export function Discover({ pid, desktopIcons, onIconDoubleClick, children }: DiscoverProps) {
  const { show: showContextMenu } = useContextMenu();
  const { blur } = useWindowManager();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    showContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'refresh',    type: 'action',    label: '새로고침', onClick: () => window.location.reload() },
        { id: 'sep1',       type: 'separator' },
        { id: 'properties', type: 'action',    label: '속성',     onClick: () => {} },
      ],
    });
  };

  return (
    <Desktop>
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 0 }}
        onPointerDown={blur}
        onContextMenu={handleContextMenu}
      />
      <DisplayProvider aspectRatio={4 / 3}>
        <WindowRenderer />
        <DesktopIconsManager
          pid={pid}
          icons={desktopIcons}
          onIconDoubleClick={onIconDoubleClick}
        />
        {children}
      </DisplayProvider>
    </Desktop>
  );
}
