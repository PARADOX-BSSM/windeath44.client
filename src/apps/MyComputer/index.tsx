import { useEffect, useState, useMemo } from 'react';
import { useMarkReady } from '@windeath44/core/react';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import { isLoggedIn, setLoggedIn, logout as doLogout } from '../Authorization';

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

interface MemorialData {
  memorialId: number;
  characterId: number;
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

export function MyComputer({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const loggedIn = isLoggedIn();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [tracingIds, setTracingIds] = useState<number[]>([]);
  const [characters, setCharacters] = useState<Map<number, CharacterData>>(new Map());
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
        setTracingIds(ids);

        if (ids.length > 0) {
          const memRes = await api.get(`${apiUrls.memorial}/memorialIds`, { params: { memorialIds: ids } });
          if (cancelled) return;
          const memorials: MemorialData[] = memRes.data.data ?? memRes.data;
          const charIds = Array.from(new Set(memorials.map(m => m.characterId)));

          const charMap = new Map<number, CharacterData>();
          await Promise.all(charIds.map(async cid => {
            try {
              const cRes = await api.get(`${apiUrls.anime}/characters/${cid}`);
              charMap.set(cid, cRes.data.data ?? cRes.data);
            } catch {}
          }));
          if (!cancelled) setCharacters(charMap);
        }
      } catch {
        doLogout();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [loggedIn]);

  const handleLogout = async () => {
    try {
      await api.post(`${apiUrls.auth}/logout`);
    } catch {}
    doLogout();
    setProfile(null);
    setTracingIds([]);
  };

  return (
    <div style={{ display: 'flex', gap: 30, padding: 30, background: '#ffd3fb', height: '100%', overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ width: 'fit-content', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 120, height: 120, borderRadius: 4, overflow: 'hidden',
            border: '3px solid #e774dd', background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {profile?.profile ? (
              <img src={profile.profile} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 14, color: '#999' }}>No Image</span>
            )}
          </div>
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20, color: '#2e2e2e' }}>
            {profile?.name ?? '게스트'}
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', paddingBottom: 20 }}>
          <button
            onClick={loggedIn ? handleLogout : undefined}
            style={{
              width: 116, padding: '6px 16px', fontFamily: "'Galmuri11', sans-serif", fontSize: 18,
              color: '#2e2e2e', background: '#ffd3fb', border: 'none', cursor: 'pointer',
              boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #2e2e2e, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
            }}
          >
            {loggedIn ? '로그아웃' : '로그인'}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 16px', overflow: 'hidden',
        boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
        background: '#ffd3fb',
      }}>
        <Section title="최근 방문한 추모관">
          {loading ? (
            <Msg text="로딩 중..." />
          ) : !loggedIn ? (
            <Msg text="로그인 후 이용할 수 있습니다." />
          ) : tracingIds.length === 0 ? (
            <Msg text="방문한 추모관이 없습니다." />
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, padding: 8 }}>
              {tracingIds.slice(0, 8).map(id => (
                <MemorialIcon key={id} memorialId={id} characters={characters} />
              ))}
            </div>
          )}
        </Section>
        <Section title="상주 추모관 목록">
          {!loggedIn ? (
            <Msg text="로그인 후 이용할 수 있습니다." />
          ) : (
            <Msg text="준비 중..." />
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', flex: '1 0 0', minHeight: 0, overflow: 'hidden' }}>
      <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 16, padding: '4px 8px', background: '#e774dd', color: '#fff', borderRadius: 2 }}>
        {title}
      </div>
      <div style={{
        flex: 1, minHeight: 0, overflow: 'auto', background: '#ffbbf5',
        boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
      }}>
        {children}
      </div>
    </div>
  );
}

function Msg({ text }: { text: string }) {
  return <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 16, color: '#9a5a95', padding: 12 }}>{text}</div>;
}

function MemorialIcon({ memorialId, characters }: { memorialId: number; characters: Map<number, CharacterData> }) {
  const [charData, setCharData] = useState<CharacterData | null>(null);

  useEffect(() => {
    for (const c of characters.values()) {
      if (c) { setCharData(c); break; }
    }
  }, [characters, memorialId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'default' }}>
      <img src="/assets/apps/memorial.svg" alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
      <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 80, lineHeight: 1.3 }}>
        {charData?.name ?? `#${memorialId}`}
      </span>
    </div>
  );
}
