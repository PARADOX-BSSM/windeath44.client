import { useEffect, useState } from 'react';
import { useKernel } from '@windeath44/core/react';
import { fetchCharactersWithAnime, type CharacterData } from '../../services/api/anime';
import { getApiStatus } from '../../services/api/errors';
import { fetchMemorials, fetchTodayMemorial } from '../../services/api/memorial';
import { useSession } from '../../services/auth/session';
import { useRequireLogin } from '../../services/auth/useRequireLogin';
import { useAsync } from '../../services/useAsync';
import { useLaunchApp } from '../../services/window/launch';

const RANKING_SIZE = 3;

export interface MemorialLink {
  memorialId: number;
  character: CharacterData;
}

async function loadMemorialLinks(memorials: Array<{ memorialId: number; characterId: number }>): Promise<MemorialLink[]> {
  if (memorials.length === 0) return [];
  const characters = await fetchCharactersWithAnime(memorials.map((memorial) => memorial.characterId));
  return memorials.flatMap(({ memorialId, characterId }) => {
    const found = characters.find(({ character }) => character.characterId === characterId);
    return found ? [{ memorialId, character: found.character }] : [];
  });
}

async function loadToday(): Promise<MemorialLink | null> {
  try {
    const [today] = await loadMemorialLinks([await fetchTodayMemorial()]);
    return today ?? null;
  } catch (error) {
    if (getApiStatus(error) === 404) return null; // 오늘 올라온 추모글이 아직 없다.
    throw error;
  }
}

async function loadHome() {
  const { data }: { data: { values: Array<{ memorialId: number; characterId: number }> } } =
    await fetchMemorials({ orderBy: 'descending-bow-count', page: 1 });
  const [today, ranking] = await Promise.all([loadToday(), loadMemorialLinks(data.values.slice(0, RANKING_SIZE))]);
  return { today, ranking };
}

export function useMobileHome() {
  const kernel = useKernel();
  const launchApp = useLaunchApp();
  const { isLoggedIn, user } = useSession();
  const requireLogin = useRequireLogin(isLoggedIn);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const token = kernel.bus.subscribe('memorial:changed', () => setRevision((n) => n + 1));
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  const home = useAsync(loadHome, 'home', '추모관을 불러오지 못했습니다.', revision);

  const openMemorial = (title: string, view: string, memorialId?: number) =>
    launchApp({ appId: 'app.memorial', title, args: { view, memorialId } });

  return {
    home,
    isLoggedIn,
    userName: user?.name ?? '',
    openToday: ({ memorialId, character }: MemorialLink) => openMemorial(`${character.name}의 추모관`, 'viewer', memorialId),
    search: () => openMemorial('추모관 검색', 'search'),
    apply: () => { if (requireLogin()) openMemorial('추모관 신청', 'apply'); },
    applications: () => openMemorial('추모관 신청 목록', 'applications'),
    manage: () => openMemorial('내 추모관 관리', 'chief'),
    openApp: (appId: string) => launchApp({ appId }),
    login: () => { kernel.bus.publish('auth:show', 0, {}); },
    signUp: () => { kernel.bus.publish('auth:show', 0, { view: 'signup' }); },
    logout: () => { kernel.bus.publish('auth:logout', 0, {}); },
  };
}
