import { fetchCharactersWithAnime, type CharacterData } from '../../../services/api/anime';
import {
  fetchMemorialPullRequests, fetchMemorialsByIds, fetchMyChiefMemorials, type MemorialData, type MemorialPullRequestData,
} from '../../../services/api/memorial';
import { useAsync, type AsyncState } from '../../../services/useAsync';
import type { MemorialContext } from './context';

export interface ChiefItem {
  memorialId: number;
  character?: CharacterData;
  bowCount: number;
  pendingCount: number;
}

export interface ChiefModel {
  state: AsyncState<ChiefItem[]>;
  visit: (item: ChiefItem) => void;
  manage: (item: ChiefItem) => void;
}

async function loadChiefItems(): Promise<ChiefItem[]> {
  const { data: ids }: { data: number[] } = await fetchMyChiefMemorials();
  if (ids.length === 0) return [];
  const { data: memorials }: { data: MemorialData[] } = await fetchMemorialsByIds(ids);
  const [characters, pending] = await Promise.all([
    fetchCharactersWithAnime(memorials.map((m) => m.characterId)),
    Promise.all(memorials.map(async (m) => {
      const { data }: { data: MemorialPullRequestData[] } = await fetchMemorialPullRequests(m.memorialId);
      return data.filter((pr) => pr.state === 'PENDING').length;
    })),
  ]);
  return memorials
    .map((m, i) => ({
      memorialId: m.memorialId,
      character: characters.find(({ character }) => character.characterId === m.characterId)?.character,
      bowCount: m.bowCount,
      pendingCount: pending[i],
    }))
    .sort((a, b) => b.pendingCount - a.pendingCount);
}

export function useChief({ nav, session, revision, openWindow }: MemorialContext): ChiefModel {
  const userId = session.user?.userId;
  const state = useAsync(
    loadChiefItems, nav.location.view === 'chief' && userId ? userId : null, '상주 추모관을 불러오지 못했습니다.', revision,
  );
  return {
    state,
    visit: ({ memorialId, character }) => openWindow(`${character?.name ?? ''}의 추모관`, { view: 'viewer', memorialId }),
    manage: ({ memorialId }) => nav.go({ view: 'requests', memorialId }),
  };
}
