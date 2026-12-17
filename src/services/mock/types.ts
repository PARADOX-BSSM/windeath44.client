import type { PasswordHash } from './crypto';

export interface UserRecord {
  userId: string;
  name: string;
  profile: string;
  role: 'USER' | 'ADMIN';
  remainToken: number;
  createdAt: string;
  /** 견본 사용자는 null — 로그인할 수 없다. */
  password: PasswordHash | null;
  emailHash: string | null;
}

export interface SessionRecord {
  accessHash: string;
  refreshHash: string;
  userId: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
}

export interface EmailCodeRecord {
  emailHash: string;
  codeHash: string;
  verified: boolean;
  attempts: number;
  expiresAt: number;
}

export interface PasswordCodeRecord {
  userId: string;
  emailHash: string;
  codeHash: string;
  verified: boolean;
  attempts: number;
  expiresAt: number;
}

export interface AnimeRecord {
  animeId: number;
  name: string;
  genres: string[];
  imageUrl: string;
}

export interface CharacterRecord {
  characterId: number;
  animeId: number;
  name: string;
  /** 작중에서 밝혀지지 않았으면 null */
  age: number | null;
  deathReason: string;
  causeOfDeathDetails: string;
  imageUrl: string;
  deathOfDay: string;
  saying: string;
  state: 'NOT_MEMORIALIZING' | 'MEMORIALIZING';
}

export interface MemorialRecord {
  memorialId: number;
  characterId: number;
  creatorId: string;
}

export interface CommitRecord {
  memorialCommitId: number;
  memorialId: number;
  userId: string;
  content: string;
  createdAt: string;
}

export interface PullRequestRecord {
  memorialPullRequestId: number;
  memorialId: number;
  userId: string;
  mergerId: string | null;
  fromCommitId: number | null;
  toCommitId: number;
  state: 'PENDING' | 'APPROVED' | 'REJECTED' | 'STORED' | 'RESOLVED';
  updatedAt: string;
}

export interface BowRecord {
  bowId: number;
  memorialId: number;
  userId: string;
  bowCount: number;
  lastBowedAt: string;
}

export interface CommentRecord {
  commentId: number;
  memorialId: number;
  userId: string;
  content: string;
  parentId: number | null;
  createdAt: string;
  likedBy: string[];
}

export interface ApplicationRecord {
  memorialApplicationId: number;
  userId: string;
  characterId: number;
  content: string;
  state: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  likedBy: string[];
  rejectedReason?: string;
}

export interface TracingRecord {
  userId: string;
  memorialId: number;
  viewedAt: string;
}

export interface LocalDb {
  version: 1;
  /** 이메일·인증코드 해시에 섞는 브라우저별 무작위 키 */
  pepper: string;
  lastId: number;
  users: UserRecord[];
  sessions: SessionRecord[];
  emailCodes: EmailCodeRecord[];
  passwordCodes: PasswordCodeRecord[];
  animes: AnimeRecord[];
  characters: CharacterRecord[];
  memorials: MemorialRecord[];
  commits: CommitRecord[];
  pullRequests: PullRequestRecord[];
  bows: BowRecord[];
  comments: CommentRecord[];
  applications: ApplicationRecord[];
  tracings: TracingRecord[];
}
