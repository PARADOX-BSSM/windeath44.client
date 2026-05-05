import { Desktop } from '@windeath44/core/shell';
import { useWindowManager, Window } from '@windeath44/core/window';
import { useContextMenu } from '@windeath44/core/context-menu';
import { DesktopIconsManager } from '../DesktopIconsManager';
import type { DesktopIcon } from '../DesktopIconsManager/useDesktopIcons';
import type { MenuItem } from '../Taskbar';

// Discover 앱 메니페스트
export const appManifest = {
  id: 'app.discover',
  name: 'Discover',
  displayName: '바탕화면',
  version: '1.0.0',
  kind: 'app' as const,
  icon: '/assets/apps/my-computer.svg',
  autoStart: true,
};

interface DiscoverProps {
  pid: number;
  desktopIcons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
  taskbar: React.ReactNode;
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

export function Discover({
  pid,
  desktopIcons,
  onIconDoubleClick,
  taskbar,
}: DiscoverProps) {
  const { show: showContextMenu } = useContextMenu();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    showContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'refresh', type: 'action', label: '새로고침', onClick: () => window.location.reload() },
        { id: 'sep1', type: 'separator' },
        { id: 'properties', type: 'action', label: '속성', onClick: () => {} },
      ],
    });
  };

  return (
    <Desktop
      wallpaper="url('/assets/system/wallpaper.svg') center / cover no-repeat, #2e2e2e"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div className="desktop-surface">
        {/* 윈도우 렌더러 */}
        <WindowRenderer />

        {/* 컨텍스트 메뉴 캐치 레이어 */}
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 0 }}
          onContextMenu={handleContextMenu}
        />

        {/* 데스크톱 아이콘 관리자 */}
        <DesktopIconsManager
          pid={pid}
          icons={desktopIcons}
          onIconDoubleClick={onIconDoubleClick}
        />

        {/* 작업표시줄 */}
        {taskbar}
      </div>
    </Desktop>
  );
}
