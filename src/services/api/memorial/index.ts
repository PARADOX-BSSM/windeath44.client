import api from '../client';
import { apiUrls } from '../config';

export interface MemorialData {
  memorialId: number;
  characterId: number;
  chiefs: string[];
  bowCount: number;
  memorialCommitId: number;
  content: string;
  userId: string;
  createdAt: string;
  mergerId: string;
  updatedAt: string;
}

export interface MemorialPullRequestData {
  memorialPullRequestId: number;
  userId: string;
  memorialCommit: {
    memorialCommitId: number;
    userId: string;
    memorial: {
      memorialId: number;
      characterId: number;
      bowCount: number;
    };
    content: string;
    createdAt: string;
  };
  memorial: {
    memorialId: number;
    characterId: number;
    bowCount: number;
  };
  state: string;
  updatedAt: string;
}

export const fetchMemorial = async (id: number): Promise<MemorialData | null> => {
  const response = await api.get(`${apiUrls.memorial}/${id}`);
  return response.data.data;
};

export const fetchMemorials = async (params: {
  orderBy: string;
  page: number;
  characters?: number[];
}) => {
  if (params.characters && params.characters.length > 0) {
    const response = await api.post(`${apiUrls.memorial}/character-filtered`, {
      orderBy: params.orderBy,
      page: params.page,
      characters: params.characters,
    });
    return response.data;
  }
  const response = await api.get(`${apiUrls.memorial}`, { params });
  return response.data;
};

export const fetchMemorialsByIds = async (memorialIds: number[]) => {
  const idsArray = memorialIds.map((id) => id.toString());
  const response = await api.get(`${apiUrls.memorial}/memorialIds`, {
    params: { memorialIds: idsArray },
    paramsSerializer: { indexes: null },
  });
  return response.data;
};

export const postMemorialCommit = async ({
  memorialId,
  content,
  userId,
}: {
  memorialId: number;
  content: string;
  userId: string;
}) => {
  const response = await api.post(
    `${apiUrls.memorial}/commit`,
    { memorialId, content },
    { headers: { 'user-id': userId, 'Content-Type': 'application/json' } },
  );
  return response.data;
};

export const postMemorialPullRequest = async ({
  memorialCommitId,
}: {
  memorialCommitId: number;
}) => {
  const response = await api.post(
    `${apiUrls.memorial}/pull-request`,
    { memorialCommitId },
    { headers: { 'Content-Type': 'application/json' } },
  );
  return response.data;
};

export const fetchMemorialPullRequests = async (memorialId: number) => {
  const response = await api.get(`${apiUrls.memorial}/pull-requests/${memorialId}`);
  return response.data;
};

export const getPullRequestDiff = async (memorialPullRequestId: number) => {
  const response = await api.get(`${apiUrls.memorial}/pull-request/${memorialPullRequestId}/diff`);
  return response.data;
};

export const mergeMemorialPullRequest = async (memorialPullRequestId: number) => {
  const response = await api.patch(`${apiUrls.memorial}/merge`, { memorialPullRequestId });
  return response.data;
};

export const resolveMemorialPullRequest = async ({
  memorialPullRequestId,
  resolved,
}: {
  memorialPullRequestId: number;
  resolved: string;
}) => {
  const response = await api.patch(`${apiUrls.memorial}/resolve`, {
    memorialPullRequestId,
    resolved,
  });
  return response.data;
};

export const rejectMemorialPullRequest = async (memorialPullRequestId: number) => {
  const response = await api.patch(`${apiUrls.memorial}/reject`, { memorialPullRequestId });
  return response.data;
};

export const fetchMyChiefMemorials = async () => {
  const response = await api.get(`${apiUrls.memorial}/chiefs/my`);
  return response.data;
};

export const fetchMemorialChiefs = async (memorialId: number) => {
  const response = await api.get(`${apiUrls.memorial}/chiefs/${memorialId}`);
  return response.data;
};

export const memorialBow = async (memorialId: number) => {
  const response = await api.post(`${apiUrls.memorial}/bow`, { memorialId });
  return response.data;
};

export const getBowStatus = async ({ userId, memorialId }: { userId: string; memorialId: number }) => {
  const response = await api.get(`${apiUrls.memorial}/bow/status/${userId}/${memorialId}`);
  return response.data;
};

export const getBowByUserId = async ({ userId, memorialId }: { userId: string; memorialId: number }) => {
  const response = await api.get(`${apiUrls.memorial}/bow/${userId}/${memorialId}`);
  return response.data;
};

export const countBowsByMemorialId = async (memorialId: number) => {
  const response = await api.get(`${apiUrls.memorial}/bow/count/${memorialId}`, {
    withCredentials: true,
  });
  return response.data;
};

export const fetchMemorialTracing = async (params: { size?: number; cursor?: number } = {}) => {
  const response = await api.get(`${apiUrls.memorial}/tracing`, { params });
  return response.data;
};
