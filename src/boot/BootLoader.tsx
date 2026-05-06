import { useEffect, useState, useCallback, type ComponentType } from 'react';
import { KernelProvider, useKernel } from '@windeath44/core/react';
import { ThemeProvider } from '@windeath44/core/theme';
import { WindowManagerProvider, useWindowManager } from '@windeath44/core/window';
import { NotificationProvider } from '@windeath44/core/notifications';
import { ContextMenuProvider } from '@windeath44/core/context-menu';
import { shellFeature, ScaleProvider } from '@windeath44/core/shell';
import { DragDropProvider } from '@windeath44/core/drag-drop';
import { startupRegistry } from '../services/startup/StartupRegistry';
import type { DesktopIcon } from '../apps/DesktopIconsManager/useDesktopIcons';
import { Discover } from '../apps/Discover';
import { TaskbarApp } from '../apps/Taskbar';
import type { MenuItem } from '../apps/Taskbar';

// ── 앱 매니페스트 로컬 타입 ────────────────────────────────────────────────────
interface LocalAppManifest {
  id: string;
  name: string;
  displayName: string;
  version: string;
  kind: 'app' | 'service';
  icon?: string;
  priority?: 'critical' | 'high' | 'normal' | 'low';
  autoStart?: boolean;
  showOnDesktop?: boolean;
  showInMenu?: boolean;
  dependencies?: string[];
  component?: ComponentType<any>;
  windowSize?: { width: number; height: number };
  windowPosition?: { x: number; y: number };
  [key: string]: unknown;
}

// ── BootScreen ────────────────────────────────────────────────────────────────
function BootScreen({ progress }: { progress: number }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#2e2e2e',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '20px', zIndex: 99999,
    }}>
      <div style={{ fontFamily: "'Galmuri11', sans-serif", fontWeight: 700, fontSize: '32px', color: '#e774dd' }}>
        windeath44
      </div>
      <div style={{ width: '300px', height: '4px', background: '#444', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{ width: `${progress * 100}%`, height: '100%', background: '#e774dd', transition: 'width 0.3s ease' }} />
      </div>
    </div>
  );
}

// ── BootLoader (내부 — providers 안에서 실행) ──────────────────────────────────
export function BootLoader() {
  const [bootPhase, setBootPhase] = useState<'loading' | 'booting' | 'complete'>('loading');
  const [progress, setProgress]   = useState(0);
  const [appPids, setAppPids]     = useState<Map<string, number> | null>(null);

  // 레지스트리에서 파생 — desktopIcons, menuItems, 창 앱 맵
  const [desktopIcons,  setDesktopIcons]  = useState<DesktopIcon[]>([]);
  const [menuItems,     setMenuItems]     = useState<MenuItem[]>([]);
  const [windowedApps,  setWindowedApps]  = useState<Map<string, LocalAppManifest>>(new Map());

  const kernel = useKernel();
  const { open: openWindow } = useWindowManager();

  // ── 앱 자동 탐색 ─────────────────────────────────────────────────────────────
  const scanApps = useCallback(async () => {
    const modules = import.meta.glob('../apps/**/index.tsx', { eager: true });

    const newWindowed  = new Map<string, LocalAppManifest>();
    const newIcons: DesktopIcon[] = [];
    const newMenuItems: MenuItem[] = [];

    for (const [, module] of Object.entries(modules)) {
      const mod = module as { appManifest?: LocalAppManifest };
      const manifest = mod.appManifest;
      if (!manifest) continue;

      if (manifest.autoStart && manifest.component) {
        // 시스템 서비스 — startupRegistry
        if (!startupRegistry.getEntry(manifest.id)) {
          startupRegistry.register({
            id: manifest.id,
            name: manifest.name,
            description: manifest.displayName,
            priority: manifest.priority ?? 'normal',
            dependencies: manifest.dependencies ?? [],
            kind: manifest.kind === 'service' ? 'service' : 'app',
            component: manifest.component,
            autoStart: true,
          });
        }
      } else if (manifest.component) {
        // 창 기반 앱 — windowedApps 맵
        newWindowed.set(manifest.id, manifest);

        if (manifest.showOnDesktop !== false) {
          newIcons.push({
            id: manifest.id.replace('app.', ''),
            name: manifest.displayName,
            icon: manifest.icon ?? '/assets/apps/default.svg',
            appId: manifest.id,
          });
        }

        if (manifest.showInMenu !== false) {
          newMenuItems.push({
            id: manifest.id,
            icon: manifest.icon ?? '/assets/apps/default.svg',
            label: manifest.displayName,
          });
        }
      }
    }

    setWindowedApps(newWindowed);
    setDesktopIcons(newIcons);
    setMenuItems(newMenuItems);
    console.log(`[BootLoader] Windowed apps: ${newWindowed.size}, Startup entries: ${startupRegistry.getAllEntries().length}`);
  }, []);

  // ── 부팅 시퀀스 ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const boot = async () => {
      setBootPhase('booting');

      await document.fonts.ready;
      setProgress(0.2);

      await scanApps();
      setProgress(0.5);

      await Promise.all(
        ['/assets/system/wallpaper.svg', '/assets/system/skeleton.png', '/assets/system/Start.svg']
          .map(src => new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = src;
          }))
      );
      setProgress(0.8);

      // SYSTEMD: 의존성 순서로 시스템 앱 스폰
      let order: string[];
      try {
        order = startupRegistry.getExecutionOrder();
      } catch (e) {
        console.error('[BootLoader] Startup order error:', e);
        order = startupRegistry.getAutoStartEntries().map(e => e.id);
      }

      const pids = new Map<string, number>();
      for (const id of order) {
        const entry = startupRegistry.getEntry(id)!;
        const proc = kernel.spawn({
          name: entry.name.toLowerCase(),
          kind: 'app',
          parentPid: kernel.initProcess.pid,
          metadata: { displayName: entry.description ?? entry.name, version: '1.0.0', packageId: id },
        });
        pids.set(id, proc.pid);
        startupRegistry.markCompleted(id);
        console.log(`[BootLoader] Started: ${id} (pid=${proc.pid})`);
      }

      setAppPids(pids);
      setProgress(1);
      setBootPhase('complete');
    };

    boot();
  }, [kernel, scanApps]);

  // ── 창 앱 실행 (레지스트리 기반 — 딕셔너리 없음) ──────────────────────────────
  function launchApp(appId: string) {
    const manifest = windowedApps.get(appId);
    if (!manifest?.component) return;
    const Comp = manifest.component;
    const proc = kernel.spawn({
      name: manifest.name.toLowerCase(),
      kind: 'app',
      parentPid: kernel.initProcess.pid,
      metadata: { displayName: manifest.displayName, version: manifest.version, packageId: manifest.id },
    });
    openWindow({
      pid: proc.pid,
      title: manifest.displayName,
      icon: manifest.icon,
      initialSize: manifest.windowSize ?? { width: 640, height: 480 },
      initialPosition: manifest.windowPosition ?? { x: 80, y: 60 },
      children: <Comp />,
    });
  }

  function handleIconDoubleClick(icon: DesktopIcon) {
    launchApp(icon.appId);
  }

  function handleStartMenuItem(item: MenuItem) {
    launchApp(item.id);
  }

  // ── 렌더 ─────────────────────────────────────────────────────────────────────
  if (bootPhase !== 'complete' || !appPids) {
    return <BootScreen progress={progress} />;
  }

  const discoverPid = appPids.get('app.discover') ?? kernel.initProcess.pid;
  const taskbarPid  = appPids.get('app.taskbar')  ?? kernel.initProcess.pid;

  const sideApps = Array.from(appPids.entries())
    .filter(([id]) => id !== 'app.discover' && id !== 'app.taskbar')
    .map(([id, pid]) => {
      const entry = startupRegistry.getEntry(id);
      if (!entry?.component) return null;
      const Comp = entry.component;
      return <Comp key={id} pid={pid} />;
    });

  return (
    <Discover
      pid={discoverPid}
      desktopIcons={desktopIcons}
      onIconDoubleClick={handleIconDoubleClick}
    >
      <TaskbarApp pid={taskbarPid} menuItems={menuItems} onMenuItemClick={handleStartMenuItem} />
      {sideApps}
    </Discover>
  );
}

// ── Default export: Provider 트리 ─────────────────────────────────────────────
export default function AppRoot() {
  return (
    <KernelProvider config={{ features: [shellFeature] }}>
      <ThemeProvider defaultTheme="dark">
        <WindowManagerProvider>
          <ScaleProvider>
            <NotificationProvider>
              <ContextMenuProvider>
                <DragDropProvider>
                  <BootLoader />
                </DragDropProvider>
              </ContextMenuProvider>
            </NotificationProvider>
          </ScaleProvider>
        </WindowManagerProvider>
      </ThemeProvider>
    </KernelProvider>
  );
}
