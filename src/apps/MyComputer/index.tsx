import { useEffect, useMemo, useState } from 'react';
import { PduiParser, PduiRenderer, defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import { isLoggedIn, setLoggedIn, logout as doLogout } from '../Authorization';
import { registerCustomWidgets } from '../../widgets';
import type React from 'react';

registerCustomWidgets();

interface ProfileData {
  userId: string;
  name: string;
  profile: string;
  role: string;
}

interface MemorialTracing {
  memorialId: number;
  viewedAt: string;
}

interface CharacterData {
  characterId: number;
  name: string;
  imageUrl: string;
}

export const appManifest = {
  id: 'app.my-computer',
  name: 'MyComputer',
  displayName: '내 컴퓨터',
  version: '1.0.0',
  kind: 'app' as const,
  singleton: true,
  icon: '/assets/apps/my-computer.svg',
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 562 },
  windowPosition: { x: 100, y: 60 },
  get component() { return MyComputer; },
};

const doc = PduiParser.parse(JSON.stringify({
  version: 1,
  meta: { title: 'MyComputer', author: 'PARADOX-BSSM' },
  root: {
    type: 'Container',
    props: {
      layout: 'horizontal',
      gap: 20,
      padding: 20,
      style: { background: '#ffd3fb', height: '100%', overflow: 'hidden', boxSizing: 'border-box' },
    },
    children: [
      {
        type: 'Container',
        props: {
          layout: 'vertical',
          gap: 0,
          style: { width: 'fit-content', height: '100%', flexShrink: 0, justifyContent: 'space-between', alignItems: 'center' },
        },
        children: [
          { type: 'ProfileCard' },
          {
            type: 'Container',
            props: { layout: 'vertical', gap: 7, style: { alignItems: 'center' } },
            children: [
              {
                type: 'AuthButton',
                props: { style: { width: 116 } },
                events: { onClick: 'handlers.authAction' },
              },
            ],
          },
        ],
      },
      {
        type: 'Container',
        props: {
          layout: 'vertical',
          gap: 4,
          padding: '5px 11px',
          style: {
            flex: '1 0 0',
            minWidth: 0,
            overflow: 'hidden',
            boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
            background: '#ffd3fb',
          },
        },
        children: [
          {
            type: 'Container',
            props: { layout: 'vertical', gap: 4, style: { width: '100%', flex: '1 0 0', minHeight: 0, overflow: 'hidden' } },
            children: [
              { type: 'SectionTitle', props: { text: '최근 방문한 추모관' } },
              {
                type: 'SunkenPanel',
                children: [
                  { type: 'ScrollBox', children: [{ type: 'RecentMemorials' }] },
                ],
              },
            ],
          },
          {
            type: 'Container',
            props: { layout: 'vertical', gap: 4, style: { width: '100%', flex: '1 0 0', minHeight: 0, overflow: 'hidden' } },
            children: [
              { type: 'SectionTitle', props: { text: '상주 추모관 목록' } },
              {
                type: 'SunkenPanel',
                children: [
                  { type: 'ScrollBox', children: [{ type: 'ChiefMemorials' }] },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
}));

const msgStyle: React.CSSProperties = {
  fontFamily: "'Galmuri11', sans-serif",
  fontSize: 16,
  color: '#9a5a95',
  padding: 12,
};

function RecentMemorials() {
  const data = usePduiData();
  const items = data.recentMemorials as { name: string; icon: string }[] | undefined;

  if (!data.isLoggedIn) {
    return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  }

  if (!items || items.length === 0) {
    return <div style={msgStyle}>방문한 추모관이 없습니다.</div>;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img src={item.icon || '/assets/apps/memorial.svg'} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>{item.name}</span>
        </div>
      ))}
    </div>
  );
}

function ChiefMemorials() {
  const data = usePduiData();

  if (!data.isLoggedIn) {
    return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  }

  return <div style={msgStyle}>준비 중...</div>;
}

function AuthButton({ style, onClick }: { style?: React.CSSProperties; onClick?: () => void }) {
  const data = usePduiData();
  const label = data.isLoggedIn ? '로그아웃' : '로그인';
  return <Button label={label} onClick={onClick} style={style} />;
}

let _registered = false;
function ensureCustomWidgets() {
  if (_registered) return;
  _registered = true;
  defaultRegistry.register('RecentMemorials', RecentMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('ChiefMemorials', ChiefMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthButton', AuthButton as React.ComponentType<Record<string, unknown>>);
}
ensureCustomWidgets();

export function MyComputer({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const loggedIn = isLoggedIn();
  const { open: openWindow } = useWindowManager();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [memorialItems, setMemorialItems] = useState<{ name: string; icon: string }[]>([]);
  const kernel = useKernel();

  useEffect(() => {
    if (pid) {
      markReady(pid);
    }
  }, [pid, markReady]);

  useEffect(() => {
    if (!loggedIn) return;
    let cancelled = false;

    (async () => {
      try {
        const userRes = await api.get(`${apiUrls.user}/profile`);
        if (cancelled) return;
        setProfile(userRes.data.data ?? userRes.data);

        const traceRes = await api.get(`${apiUrls.memorialTracing}`, { params: { size: 10 } });
        if (cancelled) return;
        const items: MemorialTracing[] = traceRes.data.data?.content ?? traceRes.data.data ?? [];
        const ids = Array.from(new Set(items.map(i => i.memorialId)));

        const memorialItems: { name: string; icon: string }[] = [];
        if (ids.length > 0) {
          const memRes = await api.get(`${apiUrls.memorial}/memorialIds`, { params: { memorialIds: ids } });
          if (cancelled) return;
          const memorials = memRes.data.data ?? memRes.data;
          const charIds: number[] = Array.from(new Set(memorials.map((m: { characterId: number }) => m.characterId)));

          const charMap = new Map<number, CharacterData>();
          await Promise.all(charIds.map(async (cid: number) => {
            try {
              const cRes = await api.get(`${apiUrls.anime}/characters/${cid}`);
              charMap.set(cid, cRes.data.data ?? cRes.data);
            } catch {}
          }));

          for (const m of memorials) {
            const c = charMap.get(m.characterId);
            memorialItems.push({ name: c?.name ?? `#${m.memorialId}`, icon: '/assets/apps/memorial.svg' });
          }
        }
        if (!cancelled) setMemorialItems(memorialItems);
      } catch (e) {
        console.error('[MyComputer] API error:', e);
      }
    })();

    return () => { cancelled = true; };
  }, [loggedIn]);

  const handlers = useMemo(() => ({
    logout: async () => {
      try { await api.post(`${apiUrls.auth}/logout`); } catch {}
      doLogout();
      setProfile(null);
      setMemorialItems([]);
    },
    authAction: () => {
      if (loggedIn) {
        handlers.logout();
      } else {
        kernel.bus.publish('auth:show', 0, {});
      }
    },
  }), [loggedIn, kernel]);

  const data = useMemo(() => ({
    userName: profile?.name ?? (loggedIn ? '로딩 중...' : '게스트'),
    userProfile: profile?.profile ?? '',
    isLoggedIn: loggedIn,
    recentMemorials: memorialItems,
  }), [profile, loggedIn, memorialItems]);

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}
