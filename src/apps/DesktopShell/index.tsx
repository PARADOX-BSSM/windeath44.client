import { Desktop } from '@windeath44/core/shell';
import { useWindowManager, Window } from '@windeath44/core/window';
import { useContextMenu } from '@windeath44/core/context-menu';
import { useKernel } from '@windeath44/core/react';
import { TaskbarApp } from '../Taskbar';
import type { MenuItem } from '../Taskbar';
import { DesktopIconsManager } from '../DesktopIconsManager';
import type { DesktopIcon } from '../DesktopIconsManager/useDesktopIcons';
import { BackgroundTasks } from '../BackgroundTasks';

interface DesktopShellProps {
  desktopIcons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
  onStartMenuItemClick?: (item: MenuItem) => void;
  onDesktopContextMenu?: (x: number, y: number) => void;
}

function WindowRenderer() {
  const { windows } = useWindowManager();
  return (
    <>
      {windows.map((win) => (
        <Window key={win.id} window={win} />
      ))}
    </>
  );
}

export function DesktopShell({
  desktopIcons,
  onIconDoubleClick,
  onStartMenuItemClick,
  onDesktopContextMenu,
}: DesktopShellProps) {
  const { show: showContextMenu } = useContextMenu();
  const kernel = useKernel();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onDesktopContextMenu) {
      onDesktopContextMenu(e.clientX, e.clientY);
    } else {
      showContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          { id: 'refresh', type: 'action', label: '새로고침', onClick: () => window.location.reload() },
          { id: 'sep1', type: 'separator' },
          { id: 'properties', type: 'action', label: '속성', onClick: () => {} },
        ],
      });
    }
  };

  return (
    <Desktop
      wallpaper="url('/assets/system/wallpaper.svg') center / cover no-repeat, #2e2e2e"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div className="desktop-surface">
        {/* 백그라운드 태스크 */}
        <BackgroundTasks pid={kernel.initProcess.pid} />

        {/* 윈도우 렌더러 */}
        <WindowRenderer />

        {/* 컨텍스트 메뉴 캐치 레이어 */}
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 0 }}
          onContextMenu={handleContextMenu}
        />

        {/* 데스크톱 아이콘 관리자 */}
        <DesktopIconsManager
          pid={kernel.initProcess.pid}
          icons={desktopIcons}
          onIconDoubleClick={onIconDoubleClick}
        />

        {/* 작업표시줄 */}
        <TaskbarApp pid={kernel.initProcess.pid} onMenuItemClick={onStartMenuItemClick} />
      </div>
    </Desktop>
  );
}
