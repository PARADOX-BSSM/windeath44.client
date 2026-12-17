import { DEFAULT_PROFILE } from '../../data/profile';
import { randomHex } from './crypto';
import {
  REAL_ANIMES, SAMPLE_APPLICATIONS, SAMPLE_MEMORIALS, SAMPLE_USERS, type SampleCharacter,
} from './seedContent';
import type { CharacterRecord, LocalDb } from './types';

const DAY = 24 * 60 * 60 * 1000;
const FIRST_GENERATED_ID = 1000;
const FIRST_ANIME_ID = 100;

/** 견본 캐릭터의 작품 이름을 작품 id로 바꾼다. */
function animeIdOf(name: SampleCharacter['anime']): number {
  const index = REAL_ANIMES.findIndex((anime) => anime.name === name);
  if (index < 0) throw new Error(`견본 작품 없음: ${name}`);
  return FIRST_ANIME_ID + index;
}

export function createSeed(now = Date.now()): LocalDb {
  const ago = (days: number) => new Date(now - days * DAY).toISOString();

  const db: LocalDb = {
    version: 1,
    pepper: randomHex(32),
    lastId: FIRST_GENERATED_ID,
    users: SAMPLE_USERS.map(({ userId, name }) => ({
      userId,
      name,
      profile: DEFAULT_PROFILE,
      role: 'USER',
      remainToken: 0,
      createdAt: ago(60),
      password: null,
      emailHash: null,
    })),
    sessions: [],
    emailCodes: [],
    passwordCodes: [],
    animes: REAL_ANIMES.map((anime, index) => ({
      animeId: FIRST_ANIME_ID + index, name: anime.name, genres: [...anime.genres], imageUrl: '',
    })),
    characters: [],
    memorials: [],
    commits: [],
    pullRequests: [],
    bows: [],
    comments: [],
    applications: [],
    tracings: [],
  };
  const id = () => { db.lastId += 1; return db.lastId; };

  const addCharacter = (source: SampleCharacter, state: CharacterRecord['state']): number => {
    const characterId = id();
    const { key, anime, name, age, deathReason, causeOfDeathDetails, deathOfDay, saying } = source;
    db.characters.push({
      characterId, animeId: animeIdOf(anime), name, age, deathReason, causeOfDeathDetails, deathOfDay, saying, state,
      imageUrl: `/assets/characters/${key}.svg`,
    });
    return characterId;
  };

  // 목록은 id 내림차순으로 보이므로 오래된 추모관부터 넣는다.
  for (const sample of [...SAMPLE_MEMORIALS].sort((a, b) => b.daysAgo - a.daysAgo)) {
    const characterId = addCharacter(sample, 'MEMORIALIZING');
    const memorialId = id();
    db.memorials.push({ memorialId, characterId, creatorId: sample.creator });

    const addVersion = (userId: string, content: string, daysAgo: number, fromCommitId: number | null): number => {
      const memorialCommitId = id();
      db.commits.push({ memorialCommitId, memorialId, userId, content, createdAt: ago(daysAgo) });
      db.pullRequests.push({
        memorialPullRequestId: id(),
        memorialId,
        userId,
        mergerId: fromCommitId === null ? userId : null,
        fromCommitId,
        toCommitId: memorialCommitId,
        state: fromCommitId === null ? 'APPROVED' : 'PENDING',
        updatedAt: ago(daysAgo),
      });
      return memorialCommitId;
    };

    const published = addVersion(sample.creator, sample.content, sample.daysAgo, null);
    for (const request of sample.requests ?? []) addVersion(request.userId, request.content, request.daysAgo, published);

    for (const [userId, bowCount] of sample.bows) {
      db.bows.push({ bowId: id(), memorialId, userId, bowCount, lastBowedAt: ago(1) });
    }

    for (const comment of [...sample.comments].sort((a, b) => b.daysAgo - a.daysAgo)) {
      const commentId = id();
      db.comments.push({
        commentId, memorialId, userId: comment.userId, content: comment.content, parentId: null,
        createdAt: ago(comment.daysAgo), likedBy: [...(comment.likedBy ?? [])],
      });
      for (const reply of comment.replies ?? []) {
        db.comments.push({
          commentId: id(), memorialId, userId: reply.userId, content: reply.content, parentId: commentId,
          createdAt: ago(reply.daysAgo), likedBy: [],
        });
      }
    }
  }

  for (const sample of [...SAMPLE_APPLICATIONS].sort((a, b) => b.daysAgo - a.daysAgo)) {
    db.applications.push({
      memorialApplicationId: id(),
      userId: sample.userId,
      characterId: addCharacter(sample, 'NOT_MEMORIALIZING'),
      content: sample.content,
      state: sample.rejectedReason ? 'REJECTED' : 'PENDING',
      createdAt: ago(sample.daysAgo),
      likedBy: [...sample.likedBy],
      ...(sample.rejectedReason ? { rejectedReason: sample.rejectedReason } : {}),
    });
  }

  return db;
}
