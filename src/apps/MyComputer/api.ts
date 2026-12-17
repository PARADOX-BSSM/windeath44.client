import api from '../../services/api/client';
import { fetchCharactersWithAnime, type CharacterData } from '../../services/api/anime';
import { fetchMemorialTracing, fetchMemorialsByIds, fetchMyChiefMemorials, type MemorialData } from '../../services/api/memorial';
import { dataUrlToFile } from '../../services/image';

export interface MemorialItem {
  memorialId: number;
  character?: CharacterData;
}

export const updateUserName = async (name: string): Promise<void> => {
  await api.patch('/users/change/name', { name });
};

export const updateUserProfile = async (profile: string): Promise<void> => {
  const formData = new FormData();
  formData.append('profile', await dataUrlToFile(profile, 'profile.jpg'));
  await api.patch('/users/change/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};

/** memorialIds의 순서를 그대로 유지한다. */
async function loadMemorials(memorialIds: number[]): Promise<MemorialItem[]> {
  if (memorialIds.length === 0) return [];
  const { data: memorials }: { data: MemorialData[] } = await fetchMemorialsByIds(memorialIds);
  const characters = await fetchCharactersWithAnime(memorials.map((memorial) => memorial.characterId));
  return memorialIds.flatMap((memorialId) => {
    const memorial = memorials.find((item) => item.memorialId === memorialId);
    const character = characters.find((item) => item.character.characterId === memorial?.characterId)?.character;
    return memorial ? [{ memorialId, character }] : [];
  });
}

export async function loadRecentMemorials(size: number): Promise<{ items: MemorialItem[]; hasNext: boolean }> {
  const { data }: { data: { hasNext: boolean; data: Array<{ memorialId: number }> } } = await fetchMemorialTracing({ size });
  const ids = [...new Set(data.data.map((visit) => visit.memorialId))];
  return { items: await loadMemorials(ids), hasNext: data.hasNext };
}

export async function loadChiefMemorials(): Promise<MemorialItem[]> {
  const { data: ids }: { data: number[] } = await fetchMyChiefMemorials();
  return loadMemorials(ids);
}
