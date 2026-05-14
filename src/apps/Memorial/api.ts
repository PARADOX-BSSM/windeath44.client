import axios from 'axios';
import { apiUrls } from '../../services/api/config';

export interface IntegratedCharacterSearchParams {
  name?: string;
  animeId?: number[];
  deathReason?: string;
  page?: number;
  size?: number;
  memorialState?: string;
}

export interface IntegratedCharacterSearchResult {
  values: Array<{
    characterId: number;
    animeId: number;
    name: string;
    imageUrl: string;
    deathReason: string;
  }>;
  total?: number;
}

export interface MemorialSearchResult {
  memorialId: number;
  characterId: number;
}

export const fetchAnimesByName = async (animeName: string, size = 10) => {
  const response = await axios.get(`${apiUrls.anime}`, {
    params: { size, animeName },
    withCredentials: true,
  });
  return response.data;
};

export const fetchIntegratedCharactersOffset = async (
  params: IntegratedCharacterSearchParams,
): Promise<{ data: IntegratedCharacterSearchResult }> => {
  const cleanParams: Record<string, unknown> = {};
  if (params.name?.trim()) cleanParams.name = params.name.trim();
  if (params.deathReason?.trim()) cleanParams.deathReason = params.deathReason.trim();
  if (params.memorialState?.trim()) cleanParams.memorialState = params.memorialState.trim();
  if (params.animeId?.length) cleanParams.animeId = params.animeId;
  if (params.page !== undefined) cleanParams.page = params.page;
  if (params.size !== undefined) cleanParams.size = params.size;

  const searchParams = new URLSearchParams();
  Object.entries(cleanParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((v) => searchParams.append(key, String(v)));
    } else {
      searchParams.set(key, String(value));
    }
  });

  const response = await axios.get(
    `${apiUrls.anime}/characters/search/integrated/offset?${searchParams.toString()}`,
    { withCredentials: true },
  );
  return response.data;
};

export const fetchMemorialsByCharacters = async (
  characters: number[],
  orderBy = 'recently-updated',
  page = 1,
): Promise<{ data: { values: MemorialSearchResult[] } }> => {
  const uniqSorted = Array.from(new Set(characters.filter((n) => Number.isInteger(n)))).sort((a, b) => a - b);
  const response = await axios.post(
    `${apiUrls.memorial}/character-filtered`,
    { orderBy, page, characters: uniqSorted },
    { withCredentials: true },
  );
  return response.data;
};