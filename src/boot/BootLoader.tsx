import { useEffect, useState, useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';
import { Discover } from '../apps/Discover';
import { TaskbarApp } from '../apps/Taskbar';
import type { DesktopIcon } from '../apps/DesktopIconsManager/useDesktopIcons';
import type { MenuItem } from '../apps/Taskbar';
import { MyComputer } from '../apps/MyComputer';
import { useWindowManager } from '@windeath44/core/window';
import { appRegistry, type AppManifest } from '@windeath44/core/kernel';

const desktopIcons: DesktopIcon[] = [
  { id: 'my-computer', name: '내 컴퓨터', icon: '/assets/apps/my-computer.svg', appId: 'app.my-computer' },
  { id: 'memorial', name: '추모관', icon: '/assets/apps/memorial.svg', appId: 'app.memorial' },
  { id: 'community', name: '커뮤니티', icon: '/assets/apps/community.svg', appId: 'app.community' },
  { id: 'chatbot', name: '채팅봇', icon: '/assets/apps/chatbot.svg', appId: 'app.chatbot' },
  { id: 'settings', name: '설정', icon: '/assets/apps/settings.svg', appId: 'app.settings' },
]

export function BootLoader() {
  const [bootPhase, setBootPhase] = useState<'loading' | 'booting' | 'complete'>('loading');
  const [progress, setProgress] = useState(0);
  const kernel = useKernel();
  const { open: openWindow } = useWindowManager();

  // 자동 앱 탐색
  const scanApps = useCallback(async () => {
    try {
      // Vite의 import.meta.glob으로 apps 디렉토리 탐색
      const modules = import.meta.glob('../apps/**/index.tsx', { eager: true });
      
      for (const [filePath, module] of Object.entries(modules)) {
        const mod = module as any;
        if (mod.appManifest) {
          const manifest: AppManifest = {
            ...mod.appManifest,
            entry: filePath,
          };
          appRegistry.register(manifest);
          console.log(`[BootLoader] Registered app: ${manifest.id}`);
        }
      }
      
      console.log(`[BootLoader] Total apps registered: ${appRegistry.getAll().length}`);
    } catch (err) {
      console.error('[BootLoader] Failed to scan apps:', err);
    }
  }, []);

  useEffect(() => {
    const boot = async () => {
      setBootPhase('booting');
      
      // 1. 폰트 로드
      await document.fonts.ready;
      setProgress(0.2);
      
      // 2. 앱 자동 탐색 및 등록
      await scanApps();
      setProgress(0.5);
      
      // 3. 에셋 프리로드
      const assets = [
        '/assets/system/wallpaper.svg',
        '/assets/system/skeleton.png',
        '/assets/system/Start.svg',
        '/assets/apps/my-computer.svg',
      ];
      
      await Promise.all(
        assets.map(src => 
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          })
        )
      );
      setProgress(0.8);
      
      // 4. core 초기화
      if (kernel.initProcess) {
        setProgress(1);
      }
      
      setBootPhase('complete');
    };

    boot();
  }, [kernel, scanApps]);

  function openMyComputer() {
    const proc = kernel.spawn({
      name: 'my-computer',
      kind: 'app',
      parentPid: kernel.initProcess.pid,
      metadata: { displayName: '내 컴퓨터', version: '1.0.0', packageId: 'app.my-computer' },
    });

    openWindow({
      pid: proc.pid,
      title: '내 컴퓨터',
      icon: '/assets/apps/my-computer.svg',
      initialSize: { width: 800, height: 563 },
      initialPosition: { x: 100, y: 60 },
      children: <MyComputer />,
    });
  }

  function handleIconDoubleClick(icon: DesktopIcon) {
    if (icon.appId === 'app.my-computer') {
      openMyComputer();
    }
  }

  function handleStartMenuItem(item: MenuItem) {
    if (item.id === 'my-computer') {
      openMyComputer();
    }
  }

  if (bootPhase !== 'complete') {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        background: '#2e2e2e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        zIndex: 99999,
      }}>
        <div style={{
          fontFamily: "'DOSIyagiBoldface', sans-serif",
          fontSize: '32px',
          color: '#e774dd',
        }}>
          windeath44
        </div>
        
        <div style={{
          width: '300px',
          height: '4px',
          background: '#444',
          borderRadius: '2px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${progress * 100}%`,
            height: '100%',
            background: '#e774dd',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Discover
        pid={kernel.initProcess.pid}
        desktopIcons={desktopIcons}
        onIconDoubleClick={handleIconDoubleClick}
      />
      <TaskbarApp
        pid={kernel.initProcess.pid}
        onMenuItemClick={handleStartMenuItem}
      />
    </>
  );
}
