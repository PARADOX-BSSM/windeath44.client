import api from '../client';
import { apiUrls } from '../config';

export interface MemorialApplicationData {
  userId: string;
  characterId: number;
  content: string;
  createdAt: string;
  state: 'PENDING' | 'APPROVED' | 'REJECTED';
  likes: number;
  didUserLiked: boolean;
  rejectedReason?: string;
  memorialApplicationId: number;
}

export interface MemorialApplicationPage {
  hasNext: boolean;
  data: MemorialApplicationData[];
}

export const applyMemorial = async ({
  characterId,
  content,
}: {
  characterId: number;
  content: string;
}): Promise<boolean> => {
  await api.post(
    `${apiUrls.memorialApplication}/apply`,
    { characterId, content },
    { headers: { 'Content-Type': 'application/json' } },
  );
  return true;
};

export const fetchMemorialApplication = async (memorialApplicationId: number) => {
  const response = await api.get(`${apiUrls.memorialApplication}/${memorialApplicationId}`, {
    withCredentials: true,
  });
  return response.data;
};

export const fetchMemorialApplications = async ({
  cursorId,
  size = 10,
  memorizingCode,
}: {
  cursorId?: number;
  size?: number;
  memorizingCode?: number;
} = {}): Promise<{ data: MemorialApplicationPage }> => {
  const params: Record<string, unknown> = { size };
  if (cursorId !== undefined) params.cursorId = cursorId;
  if (memorizingCode !== undefined) params.memorizingCode = memorizingCode;
  const response = await api.get(`${apiUrls.memorialApplication}`, {
    params,
    withCredentials: true,
  });
  return response.data;
};

export const fetchMyMemorialApplications = async ({
  cursorId,
  size = 10,
}: { cursorId?: number; size?: number } = {}): Promise<{ data: MemorialApplicationPage }> => {
  const params: Record<string, unknown> = { size };
  if (cursorId !== undefined) params.cursorId = cursorId;
  const response = await api.get(`${apiUrls.memorialApplication}/my`, {
    params,
    withCredentials: true,
  });
  return response.data;
};

export const approveMemorialApplication = async (memorialApplicationId: number) => {
  await api.patch(`${apiUrls.memorialApplication}/approve/${memorialApplicationId}`, null, {
    withCredentials: true,
  });
};

export const rejectMemorialApplication = async (
  memorialApplicationId: number,
  rejectReason: string,
) => {
  await api.patch(`${apiUrls.memorialApplication}/cancel/${memorialApplicationId}`, {
    rejectReason,
  });
};

export const deleteMemorialApplication = async (memorialApplicationId: number) => {
  await api.delete(`${apiUrls.memorialApplication}/${memorialApplicationId}`);
};

export const likeMemorialApplication = async (memorialApplicationId: number) => {
  await api.post(`${apiUrls.memorialApplication}/likes/${memorialApplicationId}`, null, {
    withCredentials: true,
  });
};

export const unlikeMemorialApplication = async (memorialApplicationId: number) => {
  await api.delete(`${apiUrls.memorialApplication}/likes/${memorialApplicationId}`, {
    withCredentials: true,
  });
};

export const updateMemorialApplication = async ({
  memorialApplicationId,
  content,
}: {
  memorialApplicationId: number;
  content: string;
}) => {
  const response = await api.patch(
    `${apiUrls.memorialApplication}/${memorialApplicationId}`,
    { content },
    { headers: { 'Content-Type': 'application/json' } },
  );
  return response.data;
};
