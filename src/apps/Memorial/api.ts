import publicApi from '../../services/api/publicClient';
import { fetchAnimes, fetchCharactersWithAnime, type AnimeData, type CharacterData } from '../../services/api/anime';
import { fetchMemorial, fetchMemorials, type MemorialData } from '../../services/api/memorial';
import { fetchUsersByIds, type UserData } from '../../services/api/user';

export interface MemorialDetail {
  memorial: MemorialData;
  character: CharacterData;
  anime?: AnimeData;
  chiefs: UserData[];
}

export interface SearchFilters {
  name: string;
  anime: string;
  deathReason: string;
}

export interface SearchItem {
  memorialId: number;
  character: CharacterData;
  animeName: string;
}

export const SEARCH_PAGE_SIZE = 7;

export async function loadMemorialDetail(memorialId: number): Promise<MemorialDetail> {
  const memorial = await fetchMemorial(memorialId);
  if (!memorial) throw new Error('추모관이 없습니다.');
  const [[found], chiefs] = await Promise.all([
    fetchCharactersWithAnime([memorial.characterId]),
    fetchUsersByIds(memorial.chiefs),
  ]);
  if (!found) throw new Error('캐릭터가 없습니다.');
  // 응답 순서가 상주 순위와 다를 수 있다.
  const ordered = memorial.chiefs.flatMap((id) => chiefs.filter((user) => user.userId === id));
  return { memorial, character: found.character, anime: found.anime, chiefs: ordered };
}

export async function loadUserNames(userIds: string[]): Promise<Map<string, UserData>> {
  const users = await fetchUsersByIds([...new Set(userIds)]);
  return new Map(users.map((user) => [user.userId, user]));
}

export async function searchMemorials(
  filters: SearchFilters,
  page: number,
): Promise<{ total: number; items: SearchItem[] }> {
  const params = new URLSearchParams({
    page: String(page - 1), size: String(SEARCH_PAGE_SIZE), memorialState: 'MEMORIALIZING',
  });
  if (filters.name.trim()) params.set('name', filters.name.trim());
  if (filters.deathReason) params.set('deathReason', filters.deathReason);
  if (filters.anime.trim()) {
    const { data: animes } = await fetchAnimes({ size: 50, animeName: filters.anime.trim() });
    if (animes.length === 0) return { total: 0, items: [] };
    animes.forEach((anime) => params.append('animeId', String(anime.animeId)));
  }

  const response = await publicApi.get(`/animes/characters/search/integrated/offset?${params.toString()}`);
  const { total, values }: { total: number; values: CharacterData[] } = response.data.data;
  if (values.length === 0) return { total, items: [] };

  const ids = values.map((character) => character.characterId);
  const [memorials, withAnime]: [
    { data: { values: Array<{ memorialId: number; characterId: number }> } },
    Awaited<ReturnType<typeof fetchCharactersWithAnime>>,
  ] = await Promise.all([
    fetchMemorials({ orderBy: 'recently-updated', page: 1, characters: ids }),
    fetchCharactersWithAnime(ids),
  ]);
  const items = values.flatMap((character) => {
    const memorial = memorials.data.values.find((m) => m.characterId === character.characterId);
    const anime = withAnime.find((item) => item.character.characterId === character.characterId)?.anime;
    return memorial ? [{ memorialId: memorial.memorialId, character, animeName: anime?.name ?? '' }] : [];
  });
  return { total, items };
}
