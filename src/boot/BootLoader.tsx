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
import type { DesktopIcon } from '../apps/DesktopIconsManager/Script';
import type { MenuItem } from '../apps/Taskbar';

registerCustomWidgets();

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
    <div style={{
      position: 'fixed', inset: 0, background: '#2e2e2e',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 14, zIndex: 99999,
    }}>
      <div style={{ fontFamily: "'Galmuri11', sans-serif", fontWeight: 700, fontSize: 22, color: '#e774dd' }}>
        windeath44
      </div>
      <div style={{ width: 200, height: 3, background: '#444', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${progress * 100}%`, height: '100%', background: '#e774dd', transition: 'width 0.3s ease' }} />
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
  const { open: openWindow, focus, restore, findByPackageId, closeAllByPid } = useWindowManager();
  const bootedRef = useRef(false);

  useEffect(() => {
    return kernel.processManager.subscribe((evt) => {
      if (evt.type === 'kill') {
        closeAllByPid(evt.process.pid);
      }
    });
  }, [kernel, closeAllByPid]);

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

      if (mode === 'shell') {
        newShell.push(manifest);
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
      } else if (mode === 'hidden') {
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
        if (manifest.autoStart && manifest.component) {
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

        if (manifest.component) {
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
    }

    setWindowedApps(newWindowed);
    setDesktopIcons(newIcons);
    setMenuItems(newMenuItems);
    setShellApps(newShell);
    console.log(`[BootLoader] Windowed: ${newWindowed.size}, Shell: ${newShell.length}, Startup: ${startupRegistry.getAllEntries().length}`);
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
        ['/assets/system/wallpaper.svg', '/assets/system/skeleton.png', '/assets/system/Start.svg']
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
        console.log(`[BootLoader] Started: ${id} (pid=${proc.pid}, status=${proc.status})`);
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

  function launchApp(appId: string) {
    console.log('[BootLoader] launchApp called:', appId, 'windowedApps:', [...windowedApps.keys()]);
    const manifest = windowedApps.get(appId);
    if (!manifest?.component) {
      console.warn('[BootLoader] No manifest/component for:', appId);
      return;
    }

    if (manifest.singleton) {
      const existing = findByPackageId(appId);
      if (existing) {
        console.log('[BootLoader] Singleton exists, focusing:', appId);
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
    console.log('[BootLoader] Spawned process:', proc.pid, 'for:', appId, 'status:', proc.status);
    openWindow({
      pid: proc.pid,
      packageId: manifest.id,
      title: manifest.displayName,
      icon: manifest.icon,
      initialSize: manifest.windowSize ?? { width: 640, height: 480 },
      initialPosition: manifest.windowPosition ?? { x: 80, y: 60 },
      children: <Comp pid={proc.pid} />,
    });
  }

  function handleIconDoubleClick(icon: DesktopIcon) {
    launchApp(icon.appId);
  }

  function handleStartMenuItem(item: MenuItem) {
    launchApp(item.id);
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
    .filter(m => m.shellRole !== 'desktop')
    .sort((a, b) => {
      const order: Record<string, number> = { taskbar: 100 };
      return (order[a.shellRole ?? ''] ?? 0) - (order[b.shellRole ?? ''] ?? 0);
    });

  const shellChildren = [...hiddenApps];
  if (criticalReady) {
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
      desktopIcons={criticalReady ? desktopIcons : []}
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
