import api from '../client';

export interface CharacterData {
  characterId: number;
  animeId: number;
  name: string;
  lifeTime: number;
  deathReason: string;
  causeOfDeathDetails?: string;
  imageUrl: string;
  bowCount: number;
  age: number;
  saying: string;
  state: string;
  deathOfDay: string;
}

export interface AnimeData {
  animeId: number;
  name: string;
  genres: string[];
  imageUrl: string;
}

export const fetchCharacter = async (characterId: number): Promise<CharacterData> => {
  const response = await api.get(`/animes/characters/${characterId}`);
  return response.data.data;
};

export const fetchCharactersByCharacterIds = async (characterIds: number[]): Promise<CharacterData[]> => {
  const response = await api.get('/animes/characters/ids', {
    params: { characterIds },
    paramsSerializer: { indexes: null },
  });
  return response.data.data;
};

export const fetchCharactersByAnimeId = async (animeId: number): Promise<CharacterData[]> => {
  const response = await api.get(`/animes/${animeId}/characters`);
  return response.data.data;
};

export const fetchAnime = async (animeId: number): Promise<AnimeData> => {
  const response = await api.get(`/animes/${animeId}`);
  return response.data.data;
};

export const fetchAnimes = async (params?: { page?: number; size?: number; search?: string }) => {
  const response = await api.get('/animes', { params });
  return response.data;
};

export const updateCharacter = async (characterId: number, data: Partial<CharacterData>) => {
  const response = await api.patch(`/animes/characters/${characterId}`, data);
  return response.data;
};