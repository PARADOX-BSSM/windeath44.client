import { useEffect, useMemo, useState } from 'react';
import { PduiParser, PduiRenderer, defaultRegistry } from '@windeath44/core/pdui';
import { useMarkReady } from '@windeath44/core/react';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import { isLoggedIn, setLoggedIn, logout as doLogout } from '../Authorization';
import { registerCustomWidgets } from '../../widgets';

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

const pduiDoc = PduiParser.parse(JSON.stringify({
  version: 1,
  meta: { title: 'MyComputer', author: 'PARADOX-BSSM' },
  root: {
    type: 'Container',
    props: {
      layout: 'horizontal',
      gap: 30,
      padding: 30,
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
            props: { layout: 'vertical', gap: 10, style: { alignItems: 'center' } },
            children: [
              {
                type: 'Button',
                props: { label: '로그아웃', style: { width: 116 } },
                events: { onClick: 'handlers.logout' },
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
          padding: '8px 16px',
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
                  {
                    type: 'ScrollBox',
                    props: {
                      style: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 24, padding: 8, alignContent: 'flex-start' },
                    },
                    children: [
                      { type: 'IconGridItem', props: { label: '로딩 중...', icon: '/assets/apps/memorial.svg' } },
                    ],
                  },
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
                  {
                    type: 'ScrollBox',
                    props: { style: { padding: 8 } },
                    children: [
                      { type: 'Label', props: { text: '준비 중...', style: { fontFamily: "'Galmuri11', sans-serif", fontSize: 16, color: '#9a5a95', padding: 12 } } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
}));

export function MyComputer({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const loggedIn = isLoggedIn();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [memorialItems, setMemorialItems] = useState<{ name: string; icon: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  useEffect(() => {
    if (!loggedIn) { setLoading(false); return; }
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
      } catch {
        doLogout();
      } finally {
        if (!cancelled) setLoading(false);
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
  }), []);

  const data = useMemo(() => ({
    userName: profile?.name ?? (loggedIn ? '로딩 중...' : '게스트'),
    userProfile: profile?.profile ?? '',
    isLoggedIn: loggedIn,
  }), [profile, loggedIn]);

  const doc = useMemo(() => {
    if (!loggedIn) return pduiDoc;

    const items = loading
      ? [{ name: '로딩 중...', icon: '/assets/apps/memorial.svg' }]
      : memorialItems.length === 0
        ? [{ name: '방문한 추모관이 없습니다', icon: '' }]
        : memorialItems;

    return PduiParser.parse(JSON.stringify({
      version: 1,
      meta: { title: 'MyComputer', author: 'PARADOX-BSSM' },
      root: {
        type: 'Container',
        props: {
          layout: 'horizontal',
          gap: 30,
          padding: 30,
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
                props: { layout: 'vertical', gap: 10, style: { alignItems: 'center' } },
                children: [
                  {
                    type: 'Button',
                    props: { label: loggedIn ? '로그아웃' : '로그인', style: { width: 116 } },
                    events: loggedIn ? { onClick: 'handlers.logout' } : undefined,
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
              padding: '8px 16px',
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
                      {
                        type: 'ScrollBox',
                        props: {
                          style: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 24, padding: 8, alignContent: 'flex-start' },
                        },
                        children: loggedIn
                          ? items.map((item, i) => ({
                              type: 'IconGridItem',
                              props: { label: item.name, icon: item.icon || '/assets/apps/memorial.svg' },
                            }))
                          : [{ type: 'Label', props: { text: '로그인 후 이용할 수 있습니다.', style: { fontFamily: "'Galmuri11', sans-serif", fontSize: 16, color: '#9a5a95', padding: 12 } } }],
                      },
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
                      {
                        type: 'ScrollBox',
                        props: { style: { padding: 8 } },
                        children: loggedIn
                          ? [{ type: 'Label', props: { text: '준비 중...', style: { fontFamily: "'Galmuri11', sans-serif", fontSize: 16, color: '#9a5a95', padding: 12 } } }]
                          : [{ type: 'Label', props: { text: '로그인 후 이용할 수 있습니다.', style: { fontFamily: "'Galmuri11', sans-serif", fontSize: 16, color: '#9a5a95', padding: 12 } } }],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    }));
  }, [loggedIn, loading, memorialItems]);

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}
