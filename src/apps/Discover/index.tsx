import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Desktop, DisplayProvider, useDisplay } from '@windeath44/core/shell';
import { useWindowManager, Window } from '@windeath44/core/window';
import { useContextMenu } from '@windeath44/core/context-menu';
import { useKernel } from '@windeath44/core/react';
import { useIsMobile } from '../../services/device/mobile';
import { getSettings, useSettings, type ScreenRatio } from '../../services/settings/settings';
import { useLaunchApp } from '../../services/window/launch';
import { fitWindow } from '../../services/window/placement';
import { DesktopIconsManager } from '../DesktopIconsManager';
import type { DesktopIcon } from '../DesktopIconsManager/Script';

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

/** 모바일에서도 전체 화면으로 펼치지 않는 작은 창. CSS 클래스 이름이 된다. */
const MOBILE_DIALOGS: Record<string, string> = {
  'service.alert': 'window-alert',
  'service.local-mail': 'window-mail',
};

const RATIOS: Record<ScreenRatio, number> = { '4:3': 4 / 3, '16:9': 16 / 9 };

interface DiscoverProps {
  pid: number;
  desktopIcons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
  children?: React.ReactNode;
}

/** 설정의 화면 비율을 적용하고, 화면이 작아지면 밖으로 나간 창을 안으로 옮긴다. */
function DisplaySync() {
  const { screenRatio } = useSettings();
  const isMobile = useIsMobile();
  const { displayWidth, displayHeight, setAspectRatio } = useDisplay();
  const wm = useWindowManager();
  const wmRef = useRef(wm);
  wmRef.current = wm;

  useEffect(() => { setAspectRatio(RATIOS[screenRatio]); }, [screenRatio, setAspectRatio]);

  useLayoutEffect(() => { document.documentElement.toggleAttribute('data-mobile', isMobile); }, [isMobile]);

  useEffect(() => {
    if (isMobile) return; // 창이 화면을 꽉 채우므로 원래 크기를 남겨둔다.
    const { windows, move, resize } = wmRef.current;
    for (const win of windows) {
      if (win.status === 'maximized') continue;
      const { initialPosition, initialSize } = fitWindow(win.size, win.position);
      if (initialSize.width !== win.size.width || initialSize.height !== win.size.height) resize(win.id, initialSize);
      if (initialPosition.x !== win.position.x || initialPosition.y !== win.position.y) move(win.id, initialPosition);
    }
  }, [displayWidth, displayHeight, isMobile]);

  return null;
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
        return (
          <div key={win.id} className={MOBILE_DIALOGS[win.packageId ?? ''] ?? 'window-page'} style={{ display: 'contents' }}>
            <Window window={win} loading={isLoading} />
          </div>
        );
      })}
    </>
  );
}

export function Discover({ pid, desktopIcons, onIconDoubleClick, children }: DiscoverProps) {
  const { show: showContextMenu } = useContextMenu();
  const { blur } = useWindowManager();
  const launchApp = useLaunchApp();
  const isMobile = useIsMobile();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    showContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'refresh',    type: 'action',    label: '새로고침', onClick: () => window.location.reload() },
        { id: 'sep1',       type: 'separator' },
        { id: 'properties', type: 'action',    label: '속성',     onClick: () => launchApp({ appId: 'app.settings' }) },
      ],
    });
  };

  return (
    <Desktop>
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 0 }}
        onPointerDown={blur}
      />
      <DisplayProvider aspectRatio={RATIOS[getSettings().screenRatio]}>
        <DisplaySync />
        <WindowRenderer />
        {!isMobile && (
          /* 아이콘 영역이 바탕화면 전체를 덮으므로 오른쪽 클릭은 여기서 받는다 */
          <div
            style={{ position: 'absolute', inset: 0 }}
            onPointerDown={blur}
            onContextMenu={desktopIcons.length > 0 ? handleContextMenu : undefined}
          >
            <DesktopIconsManager pid={pid} icons={desktopIcons} onIconDoubleClick={onIconDoubleClick} />
          </div>
        )}
        {children}
      </DisplayProvider>
    </Desktop>
  );
}
