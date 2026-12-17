import { useEffect, useState, useCallback, useRef, type ComponentType } from 'react';
import { KernelProvider, useKernel } from '@windeath44/core/react';
import { ThemeProvider } from '@windeath44/core/theme';
import { WindowManagerProvider, useWindowManager } from '@windeath44/core/window';
import { NotificationProvider } from '@windeath44/core/notifications';
import { ContextMenuProvider } from '@windeath44/core/context-menu';
import { shellFeature } from '@windeath44/core/shell';
import { DragDropProvider } from '@windeath44/core/drag-drop';
import { registerCustomWidgets } from '../widgets';
import { startupRegistry } from '../services/startup/StartupRegistry';
import { useSession } from '../services/auth/session';
import { isMobileScreen, useIsMobile } from '../services/device/mobile';
import { getSettings } from '../services/settings/settings';
import type { LaunchRequest } from '../services/window/launch';
import { fitWindow } from '../services/window/placement';
import type { DesktopIcon } from '../apps/DesktopIconsManager/Script';
import type { MenuItem } from '../apps/Taskbar';

registerCustomWidgets();

const FALLBACK_ICON = '/assets/apps/black_stone.svg';
/** 모바일에서는 이 역할의 셸만, 데스크톱에서는 나머지 셸을 보여준다. */
const MOBILE_ROLE = 'mobile-home';

type RenderMode = 'shell' | 'window' | 'hidden';

interface LocalAppManifest {
  id: string;
  name: string;
  displayName: string;
  version: string;
  kind: 'app' | 'service';
  renderMode?: RenderMode;
  shellRole?: string;
  singleton?: boolean;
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

function BootScreen({ progress }: { progress: number }) {
  return (
    <div className="boot-screen" role="status" aria-label="부팅 중">
      <div className="boot-screen-logo">
        <span>PARADOX</span>
        <strong>windeath44</strong>
      </div>
      <div className="boot-screen-gauge">
        <div style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}

export function BootLoader() {
  const [bootPhase, setBootPhase] = useState<'loading' | 'booting' | 'complete'>('loading');
  const [progress, setProgress]   = useState(0);
  const [appPids, setAppPids]     = useState<Map<string, number> | null>(null);
  const [criticalReady, setCriticalReady] = useState(false);

  const [desktopIcons,  setDesktopIcons]  = useState<DesktopIcon[]>([]);
  const [menuItems,     setMenuItems]     = useState<MenuItem[]>([]);
  const [windowedApps,  setWindowedApps]  = useState<Map<string, LocalAppManifest>>(new Map());
  const [shellApps,     setShellApps]     = useState<LocalAppManifest[]>([]);

  const kernel = useKernel();
  const wm = useWindowManager();
  const { windows, open: openWindow, focus, restore, findByPackageId } = wm;
  // 창 목록이 바뀔 때마다 함수가 새로 만들어지므로, 효과에서는 ref로 최신 함수를 쓴다.
  const closeAllByPidRef = useRef(wm.closeAllByPid);
  closeAllByPidRef.current = wm.closeAllByPid;
  const { locked } = useSession();
  const isMobile = useIsMobile();
  const bootedRef = useRef(false);
  /** 바탕화면에서 실행한 프로세스. 값은 창이 한 번이라도 열렸는지 여부 */
  const launchedRef = useRef(new Map<number, boolean>());

  useEffect(() => {
    return kernel.processManager.subscribe((evt) => {
      if (evt.type === 'kill') {
        launchedRef.current.delete(evt.process.pid);
        closeAllByPidRef.current(evt.process.pid);
      }
    });
  }, [kernel]);

  // 창을 모두 닫은 앱의 프로세스는 남겨두지 않는다.
  useEffect(() => {
    const open = new Set(windows.map((win) => win.pid));
    for (const [pid, opened] of [...launchedRef.current]) {
      if (open.has(pid)) launchedRef.current.set(pid, true);
      else if (opened) kernel.processManager.kill(pid);
    }
  }, [windows, kernel]);

  // 로그아웃하면 이전 사용자가 열어둔 창을 모두 닫는다.
  useEffect(() => {
    if (!appPids) return;
    const token = kernel.bus.subscribe('auth:logout', () => {
      for (const pid of [...launchedRef.current.keys()]) kernel.processManager.kill(pid);
      for (const pid of appPids.values()) closeAllByPidRef.current(pid);
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [appPids, kernel]);

  const scanModules = useCallback(async () => {
    const modules = import.meta.glob('../apps/**/index.tsx', { eager: true });

    const newWindowed = new Map<string, LocalAppManifest>();
    const newIcons: DesktopIcon[] = [];
    const newMenuItems: MenuItem[] = [];
    const newShell: LocalAppManifest[] = [];

    for (const [, module] of Object.entries(modules)) {
      const mod = module as { appManifest?: LocalAppManifest };
      const manifest = mod.appManifest;
      if (!manifest) continue;

      const mode: RenderMode = manifest.renderMode ?? 'window';

      if (mode === 'shell') newShell.push(manifest);

      if (mode !== 'window') {
        if (manifest.component) {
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
      } else {
        if (manifest.component) {
          newWindowed.set(manifest.id, manifest);

          if (manifest.showOnDesktop !== false) {
            newIcons.push({
              id: manifest.id.replace('app.', ''),
              name: manifest.displayName,
              icon: manifest.icon ?? FALLBACK_ICON,
              appId: manifest.id,
            });
          }

          if (manifest.showInMenu !== false) {
            newMenuItems.push({
              id: manifest.id,
              icon: manifest.icon ?? FALLBACK_ICON,
              label: manifest.displayName,
            });
          }
        }
      }
    }

    setWindowedApps(newWindowed);
    setDesktopIcons(newIcons);
    setMenuItems(newMenuItems);
    setShellApps(newShell);
  }, []);


  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;

    const boot = async () => {
      setBootPhase('booting');

      await document.fonts.ready;
      setProgress(0.2);

      await scanModules();
      setProgress(0.5);

      await Promise.all(
        ['/assets/system/skeleton.png', '/assets/system/Start.svg']
          .map(src => new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = src;
          }))
      );
      setProgress(0.8);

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
        const isService = entry.kind === 'service';
        const proc = kernel.spawn({
          name: entry.name.toLowerCase(),
          kind: entry.kind,
          parentPid: kernel.initProcess.pid,
          ...(isService ? { initialStatus: 'loading' as const } : {}),
          metadata: { displayName: entry.description ?? entry.name, version: '1.0.0', packageId: id },
        });
        pids.set(id, proc.pid);
        startupRegistry.markCompleted(id);
      }

      setAppPids(pids);
      setProgress(1);
      setBootPhase('complete');
    };

    boot();
  }, [kernel, scanModules]);

  useEffect(() => {
    if (!appPids) return;

    const criticalPids = [...appPids.entries()]
      .filter(([id]) => {
        const entry = startupRegistry.getEntry(id);
        return entry?.kind === 'service' && entry?.priority === 'critical';
      })
      .map(([, pid]) => pid);

    if (criticalPids.length === 0) {
      setCriticalReady(true);
      return;
    }

    const check = () => {
      const allReady = criticalPids.every(pid => {
        const proc = kernel.processManager.get(pid);
        return proc?.status === 'running';
      });
      if (allReady) setCriticalReady(true);
    };

    check();
    return kernel.processManager.subscribe(check);
  }, [appPids, kernel]);

  function launchApp({ appId, title, args }: LaunchRequest) {
    const manifest = windowedApps.get(appId);
    if (!manifest?.component) {
      console.warn('[BootLoader] 실행할 수 없는 앱:', appId);
      return;
    }

    if (manifest.singleton) {
      const existing = findByPackageId(appId);
      if (existing) {
        if (existing.status === 'minimized') restore(existing.id);
        else focus(existing.id);
        return;
      }
    }

    const Comp = manifest.component;
    const proc = kernel.spawn({
      name: manifest.name.toLowerCase(),
      kind: manifest.kind,
      parentPid: kernel.initProcess.pid,
      metadata: { displayName: manifest.displayName, version: manifest.version, packageId: manifest.id },
    });
    launchedRef.current.set(proc.pid, false);
    // 같은 앱을 여러 번 열어도 창이 정확히 겹치지 않게 조금씩 비껴 놓는다.
    const offset = (launchedRef.current.size - 1) % 5 * 24;
    const { x, y } = manifest.windowPosition ?? { x: 80, y: 60 };
    const position = { x: x + offset, y: y + offset };
    const size = manifest.windowSize ?? { width: 640, height: 480 };
    openWindow({
      pid: proc.pid,
      packageId: manifest.id,
      title: title ?? manifest.displayName,
      icon: manifest.icon,
      ...(isMobile ? { initialSize: size, initialPosition: position } : fitWindow(size, position)),
      children: <Comp pid={proc.pid} launchArgs={args} />,
    });
  }

  const launchAppRef = useRef(launchApp);
  launchAppRef.current = launchApp;

  useEffect(() => {
    const token = kernel.bus.subscribe('app:launch', (event) => launchAppRef.current(event.payload as LaunchRequest));
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  // 로그인 화면을 지날 때마다 시작 프로그램을 연다.
  useEffect(() => {
    if (locked || isMobileScreen() || !getSettings().showBootNotification) return;
    for (const manifest of windowedApps.values()) {
      if (manifest.autoStart) launchAppRef.current({ appId: manifest.id });
    }
  }, [locked, windowedApps]);

  function handleIconDoubleClick(icon: DesktopIcon) {
    launchApp({ appId: icon.appId });
  }

  function handleStartMenuItem(item: MenuItem) {
    launchApp({ appId: item.id });
  }

  if (bootPhase !== 'complete' || !appPids) {
    return <BootScreen progress={progress} />;
  }

  const desktopManifest = shellApps.find(m => m.shellRole === 'desktop');
  const DesktopComp = desktopManifest?.component;
  const desktopPid = desktopManifest ? (appPids.get(desktopManifest.id) ?? kernel.initProcess.pid) : kernel.initProcess.pid;

  const hiddenApps = Array.from(appPids.entries())
    .filter(([id]) => {
      const entry = startupRegistry.getEntry(id);
      return entry && entry.kind === 'service' && !shellApps.some(s => s.id === id);
    })
    .map(([id, pid]) => {
      const entry = startupRegistry.getEntry(id);
      if (!entry?.component) return null;
      const Comp = entry.component;
      return <Comp key={id} pid={pid} />;
    });

  const nonDesktopShell = shellApps
    .filter(m => m.shellRole !== 'desktop' && (m.shellRole === MOBILE_ROLE) === isMobile)
    .sort((a, b) => {
      const order: Record<string, number> = { taskbar: 100 };
      return (order[a.shellRole ?? ''] ?? 0) - (order[b.shellRole ?? ''] ?? 0);
    });

  const shellChildren = [...hiddenApps];
  const desktopReady = criticalReady && !locked;
  if (desktopReady) {
    for (const m of nonDesktopShell) {
      const Comp = m.component!;
      const pid = appPids.get(m.id) ?? kernel.initProcess.pid;
      if (m.shellRole === 'taskbar') {
        shellChildren.push(<Comp key={m.id} pid={pid} menuItems={menuItems} onMenuItemClick={handleStartMenuItem} />);
      } else {
        shellChildren.push(<Comp key={m.id} pid={pid} />);
      }
    }
  }

  if (!DesktopComp) {
    return <>{shellChildren}</>;
  }

  return (
    <DesktopComp
      pid={desktopPid}
      desktopIcons={desktopReady ? desktopIcons : []}
      onIconDoubleClick={handleIconDoubleClick}
    >
      {shellChildren}
    </DesktopComp>
  );
}

export default function AppRoot() {
  return (
    <KernelProvider config={{ features: [shellFeature] }}>
      <ThemeProvider defaultTheme="dark">
        <WindowManagerProvider>
          <NotificationProvider>
            <ContextMenuProvider>
              <DragDropProvider>
                <BootLoader />
              </DragDropProvider>
            </ContextMenuProvider>
          </NotificationProvider>
        </WindowManagerProvider>
      </ThemeProvider>
    </KernelProvider>
  );
}
