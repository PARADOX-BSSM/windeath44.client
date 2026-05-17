import { useState, useEffect, useMemo, useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';
import api from '../../services/api/client';
import { apiUrls } from '../../services/api/config';
import { fetchMemorialTracing, fetchMyChiefMemorials, fetchMemorialsByIds } from '../../services/api/memorial';
import { fetchUser, type UserData } from '../../services/api/user';

interface CharacterData {
  characterId: number;
  name: string;
  imageUrl: string;
}

interface MemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
}

interface ChiefMemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
  characterName?: string;
  characterImage?: string;
}

export function useMyComputerScript() {
  const kernel = useKernel();
  const [loggedIn, setLoggedIn] = useState(false);
  const [profile, setProfile] = useState<UserData | null>(null);
  const [recentMemorials, setRecentMemorials] = useState<MemorialItem[]>([]);
  const [chiefMemorials, setChiefMemorials] = useState<ChiefMemorialItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = kernel.bus.subscribe('auth:state', (event) => {
      const data = event.payload as { isLoggedIn: boolean };
      setLoggedIn(data.isLoggedIn);
    });
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  const loadData = useCallback(async () => {
    if (!loggedIn) {
      setProfile(null);
      setRecentMemorials([]);
      setChiefMemorials([]);
      return;
    }

    setLoading(true);
    try {
      const userData = await fetchUser();
      setProfile(userData);

      const tracingResponse = await fetchMemorialTracing({ size: 6 });
      const tracingItems: Array<{ memorialId: number }> = tracingResponse.data?.content || tracingResponse.data || [];

      if (tracingItems.length > 0) {
        const memorialIds = [...new Set(tracingItems.map(item => item.memorialId))];
        const memorialsData = await fetchMemorialsByIds(memorialIds);
        const memorials: Array<{ memorialId: number; characterId: number }> = memorialsData.data || memorialsData || [];

        const characterIds = [...new Set(memorials.map(m => m.characterId))];
        const characterMap = new Map<number, CharacterData>();
        await Promise.all(characterIds.map(async (id) => {
          try {
            const res = await api.get(`${apiUrls.anime}/characters/${id}`);
            characterMap.set(id, res.data.data || res.data);
          } catch { /* ignore */ }
        }));

        setRecentMemorials(memorials.map(m => ({
          memorialId: m.memorialId,
          name: characterMap.get(m.characterId)?.name ?? `#${m.memorialId}`,
          characterId: m.characterId,
        })));
      }

      const chiefResponse = await fetchMyChiefMemorials();
      const chiefData: Array<{ memorialId: number; characterId: number; name: string }> = chiefResponse.data || chiefResponse || [];

      if (chiefData.length > 0) {
        const characterIds = [...new Set(chiefData.map(item => item.characterId))];
        const characterMap = new Map<number, CharacterData>();
        await Promise.all(characterIds.map(async (id) => {
          try {
            const res = await api.get(`${apiUrls.anime}/characters/${id}`);
            characterMap.set(id, res.data.data || res.data);
          } catch { /* ignore */ }
        }));

        setChiefMemorials(chiefData.map(item => {
          const char = characterMap.get(item.characterId);
          return {
            memorialId: item.memorialId,
            name: item.name,
            characterId: item.characterId,
            characterName: char?.name,
            characterImage: char?.imageUrl,
          };
        }));
      }
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  }, [loggedIn]);

  useEffect(() => { loadData(); }, [loadData]);

  const handlers = useMemo(() => ({
    authAction: () => {
      if (loggedIn) kernel.bus.publish('auth:logout', 0, {});
      else kernel.bus.publish('auth:show', 0, {});
    },
  }), [loggedIn, kernel]);

  const data = useMemo(() => ({
    userName: profile?.name ?? (loggedIn ? '로딩 중...' : '게스트'),
    userProfile: profile?.profile ?? '',
    _isLoggedIn: loggedIn,
    _loading: loading,
    _recentMemorials: recentMemorials,
    _chiefMemorials: chiefMemorials,
  }), [profile, loggedIn, loading, recentMemorials, chiefMemorials]);

  return { handlers, data };
}
