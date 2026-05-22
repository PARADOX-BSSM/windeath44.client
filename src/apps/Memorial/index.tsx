import { useEffect, useCallback } from 'react';
import { PduiRenderer } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager, useWindowId } from '@windeath44/core/window';
import { ViewManagerProvider, useViewManager } from '@windeath44/core/router';
import './Widgets';
import { menuViewConfig, memorialViewConfig, type MemorialView } from './Views';
import { useMemorialScript } from './Script';

export const appManifest = {
  id: 'app.memorial',
  name: 'Memorial',
  displayName: '추모관',
  version: '0.1.0',
  kind: 'app' as const,
  singleton: false,
  autoStart: false,
  priority: 'normal' as const,
  icon: '/assets/apps/memorial.svg',
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 562 },
  windowPosition: { x: 100, y: 60 },
  get component() {
    return MemorialMenu;
  },
};

export function MemorialMenu({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const wm = useWindowManager();
  const kernel = useKernel();
  const windowId = useWindowId();

  const alert = useCallback((text: string) => {
    kernel.bus.publish('alert:show', 0, { text, icon: '/assets/apps/black_stone.svg' });
  }, [kernel]);

  const openMemorialWindow = useCallback((view: MemorialView, memorialId?: number, characterId?: number) => {
    const titles: Record<MemorialView, string> = {
      menu: '추모관 메뉴',
      search: '추모관 검색',
      applicationList: '신청 목록',
      apply: '추모관 신청',
      viewer: '추모관',
      preview: '미리보기',
      commit: '문서 수정',
      history: '수정 기록',
      chief: '관리',
      prManager: 'PR 관리',
      prDetail: 'PR 상세',
      prPreview: '미리보기',
      conflictResolve: '충돌 해결',
      bow: '절 하기',
      applicationViewer: '신청 상세',
      applicationEdit: '신청 수정',
      loading: '로딩',
    };
    const config = { ...memorialViewConfig, initialView: view };
    wm.open({
      pid: pid ?? 0,
      packageId: 'app.memorial',
      parentWindowId: windowId ?? undefined,
      title: titles[view],
      icon: '/assets/apps/memorial.svg',
      initialSize: { width: 800, height: 562 },
      minSize: { width: 400, height: 300 },
      initialPosition: { x: 120 + Math.random() * 60, y: 80 + Math.random() * 40 },
      children: (
        <ViewManagerProvider config={config}>
          <MemorialContent initialMemorialId={memorialId} initialCharacterId={characterId} />
        </ViewManagerProvider>
      ),
    });
  }, [wm, pid, windowId]);

  return (
    <ViewManagerProvider config={menuViewConfig}>
      <MemorialMenuInner pid={pid} wm={wm} alert={alert} openMemorialWindow={openMemorialWindow} markReady={markReady} />
    </ViewManagerProvider>
  );
}

function MemorialContent({ initialMemorialId, initialCharacterId }: {
  initialMemorialId?: number;
  initialCharacterId?: number;
}) {
  const wm = useWindowManager();
  const kernel = useKernel();
  const vm = useViewManager<MemorialView>();

  const alert = useCallback((text: string) => {
    kernel.bus.publish('alert:show', 0, { text, icon: '/assets/apps/black_stone.svg' });
  }, [kernel]);

  const { handlers, data } = useMemorialScript(wm, () => {}, alert, initialMemorialId ?? 0, initialCharacterId ?? 0);

  return <PduiRenderer document={vm.currentViewDef.pduiDocument!} handlers={handlers} data={data} />;
}

function MemorialMenuInner({ pid, wm, alert, openMemorialWindow, markReady }: {
  pid?: number;
  wm: ReturnType<typeof useWindowManager>;
  alert: (text: string) => void;
  openMemorialWindow: (view: MemorialView, memorialId?: number, characterId?: number) => void;
  markReady: ReturnType<typeof useMarkReady>;
}) {
  const vm = useViewManager<MemorialView>();
  const { handlers, data } = useMemorialScript(wm, openMemorialWindow, alert);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  return <PduiRenderer document={vm.currentViewDef.pduiDocument!} handlers={handlers} data={data} />;
}

export { MemorialMenu as Memorial };
