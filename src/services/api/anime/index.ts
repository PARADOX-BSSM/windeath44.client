import api from '../client';

export interface CharacterData {
  characterId: number;
  animeId: number;
  name: string;
  deathReason: string;
  causeOfDeathDetails?: string;
  imageUrl: string;
  bowCount: number;
  /** 작중에서 밝혀지지 않았으면 null */
  age: number | null;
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

export interface CharacterWithAnime {
  character: CharacterData;
  anime: AnimeData;
}

export const fetchCharactersWithAnime = async (characterIds: number[]): Promise<CharacterWithAnime[]> => {
  if (characterIds.length === 0) return [];
  const response = await api.get('/animes/characters/search/characterIds/with-anime', {
    params: { characterIds },
    paramsSerializer: { indexes: null },
  });
  return response.data.data;
};

export const fetchAnime = async (animeId: number): Promise<AnimeData> => {
  const response = await api.get(`/animes/${animeId}`);
  return response.data.data;
};

export const fetchAnimes = async (params: {
  size: number; cursorId?: number; animeName?: string;
}): Promise<{ hasNext: boolean; data: AnimeData[] }> => {
  const response = await api.get('/animes', { params });
  return response.data.data;
};

export interface CharacterInput {
  animeId: number;
  name: string;
  age: number;
  saying: string;
  deathReason: string;
  causeOfDeathDetails: string;
  deathOfDay: string;
  imageUrl: string;
}

export const createCharacter = async (input: CharacterInput): Promise<number> => {
  const response = await api.post('/animes/characters', input);
  return response.data.data.characterId;
};

export const uploadCharacterImage = async (image: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', image);
  const response = await api.post('/animes/characters/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data.fileUrl;
};
