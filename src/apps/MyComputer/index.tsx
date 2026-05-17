import { useEffect, useMemo, useState } from 'react';
import { PduiParser, PduiRenderer, defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { useMarkReady, useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import { registerCustomWidgets } from '../../widgets';
import { fetchMemorialTracing, fetchMyChiefMemorials, fetchMemorialsByIds } from '../../services/api/memorial';
import { fetchUser } from '../../services/api/user';
import mainPage from './Pages/main.pdui.json';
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

interface MemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
  description?: string;
}

interface ChiefMemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
  description?: string;
  characterName?: string;
  characterImage?: string;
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

const doc = PduiParser.parse(JSON.stringify(mainPage));

const msgStyle: React.CSSProperties = {
  fontFamily: "'Galmuri11', sans-serif",
  fontSize: 16,
  color: '#9a5a95',
  padding: 12,
};

function RecentMemorials() {
  const data = usePduiData();
  const items = data.recentMemorials as MemorialItem[] | undefined;

  if (!data.isLoggedIn) {
    return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  }

  if (data.loading) {
    return <div style={msgStyle}>로딩 중...</div>;
  }

  if (!items || items.length === 0) {
    return <div style={msgStyle}>방문한 추모관이 없습니다.</div>;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img src={'/assets/apps/memorial.svg'} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>{item.name}</span>
        </div>
      ))}
    </div>
  );
}

function ChiefMemorials() {
  const data = usePduiData();
  const items = data.chiefMemorials as ChiefMemorialItem[] | undefined;

  if (!data.isLoggedIn) {
    return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  }

  if (data.loading) {
    return <div style={msgStyle}>로딩 중...</div>;
  }

  if (!items || items.length === 0) {
    return <div style={msgStyle}>상주 추모관이 없습니다.</div>;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img 
            src={item.characterImage || '/assets/apps/memorial.svg'} 
            alt="" 
            style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '4px' }} 
            draggable={false} 
          />
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>
            {item.characterName || item.name}
          </span>
        </div>
      ))}
    </div>
  );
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
  const [loggedIn, setLoggedIn] = useState(false);
  const [authUser, setAuthUser] = useState<ProfileData | null>(null);
  const { open: openWindow } = useWindowManager();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [recentMemorials, setRecentMemorials] = useState<MemorialItem[]>([]);
  const [chiefMemorials, setChiefMemorials] = useState<ChiefMemorialItem[]>([]);
  const [loading, setLoading] = useState(false);
  const kernel = useKernel();

  // auth:state 이벤트 구독
  useEffect(() => {
    const token = kernel.bus.subscribe('auth:state', (data: { isLoggedIn: boolean; user: ProfileData | null }) => {
      setLoggedIn(data.isLoggedIn);
      setAuthUser(data.user);
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  useEffect(() => {
    if (pid) {
      markReady(pid);
    }
  }, [pid, markReady]);

  const loadUserData = async () => {
    if (!loggedIn) {
      setProfile(null);
      setRecentMemorials([]);
      setChiefMemorials([]);
      return;
    }

    setLoading(true);
    try {
      // 1. 사용자 프로필 로드
      const userData = await fetchUser();
      setProfile(userData);

      // 2. 최근 방문 추모관 로드
      const tracingResponse = await fetchMemorialTracing({ size: 6 });
      const tracingItems = tracingResponse.data?.content || tracingResponse.data || [];
      
      if (tracingItems.length > 0) {
        const memorialIds = Array.from(new Set(tracingItems.map((item: any) => item.memorialId)));
        const memorialsData = await fetchMemorialsByIds(memorialIds);
        const memorials = memorialsData.data || memorialsData || [];
        
        // 캐릭터 정보 로드 (원본과 동일하게)
        const characterIds = Array.from(new Set(memorials.map((m: any) => m.characterId)));
        const characterMap = new Map<number, CharacterData>();
        
        await Promise.all(characterIds.map(async (characterId: number) => {
          try {
            const response = await api.get(`${apiUrls.anime}/characters/${characterId}`);
            characterMap.set(characterId, response.data.data || response.data);
          } catch (error) {
            console.error(`Failed to load character ${characterId}:`, error);
          }
        }));

        const recentItems: MemorialItem[] = memorials.map((memorial: any) => {
          const character = characterMap.get(memorial.characterId);
          return {
            memorialId: memorial.memorialId,
            name: character?.name || `#${memorial.memorialId}`,
            characterId: memorial.characterId,
            description: memorial.description,
          };
        });
        
        setRecentMemorials(recentItems);
      }

      // 3. 상주 추모관 로드
      const chiefResponse = await fetchMyChiefMemorials();
      const chiefData = chiefResponse.data || chiefResponse || [];
      
      if (chiefData.length > 0) {
        const characterIds = Array.from(new Set(chiefData.map((item: any) => item.characterId)));
        const characterMap = new Map<number, CharacterData>();
        
        await Promise.all(characterIds.map(async (characterId: number) => {
          try {
            const response = await api.get(`${apiUrls.anime}/characters/${characterId}`);
            characterMap.set(characterId, response.data.data || response.data);
          } catch (error) {
            console.error(`Failed to load character ${characterId}:`, error);
          }
        }));

        const chiefItems: ChiefMemorialItem[] = chiefData.map((item: any) => {
          const character = characterMap.get(item.characterId);
          return {
            memorialId: item.memorialId,
            name: item.name,
            characterId: item.characterId,
            description: item.description,
            characterName: character?.name,
            characterImage: character?.imageUrl,
          };
        });
        
        setChiefMemorials(chiefItems);
      }
    } catch (error) {
      console.error('[MyComputer] Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, [loggedIn]);

  const handlers = useMemo(() => ({
    authAction: () => {
      if (loggedIn) {
        kernel.bus.publish('auth:logout', 0, {});
      } else {
        kernel.bus.publish('auth:show', 0, {});
      }
    },
  }), [loggedIn, kernel]);

  const data = useMemo(() => ({
    userName: profile?.name ?? (loggedIn ? '로딩 중...' : '게스트'),
    userProfile: profile?.profile ?? '',
    isLoggedIn: loggedIn,
    loading,
    recentMemorials,
    chiefMemorials,
  }), [profile, loggedIn, loading, recentMemorials, chiefMemorials]);

  return <PduiRenderer document={doc} handlers={handlers} data={data} />;
}
