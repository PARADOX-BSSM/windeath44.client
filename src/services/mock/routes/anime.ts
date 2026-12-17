import { DEATH_REASONS } from '../../../data/deathReasons';
import { nextId, readDb, updateDb } from '../db';
import { badRequest, forbidden, notFound } from '../errors';
import {
  cursorPage, queryNumber, queryNumbers, readImage, readNumber, readString, readText, route,
} from '../http';
import type { CharacterRecord, LocalDb } from '../types';
import { totalBows } from './bows';

const toCharacterResponse = (db: LocalDb, character: CharacterRecord) => {
  const memorial = db.memorials.find((m) => m.characterId === character.characterId);
  return { ...character, bowCount: memorial ? totalBows(db, memorial.memorialId) : 0 };
};

function findCharacter(db: LocalDb, characterId: number): CharacterRecord {
  const character = db.characters.find((c) => c.characterId === characterId);
  if (!character) throw notFound('Character not found');
  return character;
}

function readDeathReason(value: string): string {
  if (!DEATH_REASONS.some((reason) => reason === value)) throw badRequest('Character cause of death casting failed');
  return value;
}

const includes = (text: string, keyword: string) =>
  text.toLowerCase().replace(/\s/g, '').includes(keyword.toLowerCase().replace(/\s/g, ''));

export const animeRoutes = [
  route('GET', '/animes', ({ query }) => {
    const keyword = query.get('animeName') ?? '';
    const animes = readDb().animes
      .filter((a) => includes(a.name, keyword))
      .sort((a, b) => b.animeId - a.animeId);
    return {
      message: 'find animes',
      data: cursorPage(animes, (a) => a.animeId, queryNumber(query, 'cursorId'), queryNumber(query, 'size') ?? 10),
    };
  }),

  route('POST', '/animes/characters/image', async ({ body, requireUser }) => {
    requireUser();
    return { message: 'upload image', data: { fileUrl: await readImage(body, 'image') } };
  }),

  route('POST', '/animes/characters', ({ body, requireUser }) => {
    requireUser();
    const age = readNumber(body, 'age');
    if (age < 0) throw badRequest('age is invalid');
    const input = {
      animeId: readNumber(body, 'animeId'),
      name: readText(body, 'name', 40),
      age,
      saying: readText(body, 'saying', 200),
      deathReason: readDeathReason(readString(body, 'deathReason')),
      causeOfDeathDetails: readString(body, 'causeOfDeathDetails').trim().slice(0, 100),
      deathOfDay: readString(body, 'deathOfDay').trim().slice(0, 10),
      imageUrl: readText(body, 'imageUrl', Infinity),
    };
    const characterId = updateDb((db) => {
      if (!db.animes.some((a) => a.animeId === input.animeId)) throw notFound('Anime not found');
      const id = nextId(db);
      db.characters.push({ characterId: id, ...input, state: 'NOT_MEMORIALIZING' });
      return id;
    });
    return { message: 'create character', data: { characterId } };
  }),

  route('GET', '/animes/characters/search/characterIds/with-anime', ({ query }) => {
    const db = readDb();
    const ids = queryNumbers(query, 'characterIds');
    return {
      message: 'find characters with anime by character ids',
      data: db.characters.filter((c) => ids.includes(c.characterId)).map((c) => ({
        character: toCharacterResponse(db, c),
        anime: db.animes.find((a) => a.animeId === c.animeId),
      })),
    };
  }),

  route('GET', '/animes/characters/search/integrated/offset', ({ query }) => {
    const db = readDb();
    const name = query.get('name') ?? '';
    const animeIds = queryNumbers(query, 'animeId');
    const reason = query.get('deathReason');
    if (reason) readDeathReason(reason);
    const state = query.get('memorialState');
    const page = queryNumber(query, 'page') ?? 0;
    const size = queryNumber(query, 'size') ?? 10;

    const found = db.characters
      .filter((c) => includes(c.name, name)
        && (animeIds.length === 0 || animeIds.includes(c.animeId))
        && (!reason || c.deathReason === reason)
        && (!state || c.state === state))
      .sort((a, b) => b.characterId - a.characterId);
    return {
      message: 'find character ids integrated',
      data: {
        total: found.length,
        values: found.slice(page * size, (page + 1) * size).map((c) => toCharacterResponse(db, c)),
      },
    };
  }),

  route('GET', '/animes/characters/:id', ({ params }) => {
    const db = readDb();
    return { message: 'find character', data: toCharacterResponse(db, findCharacter(db, Number(params.id))) };
  }),

  // 신청이 거절·취소된 캐릭터가 남지 않도록, 추모관이 없는 캐릭터만 지울 수 있다.
  route('DELETE', '/animes/characters/:id', ({ params, requireUser }) => {
    requireUser();
    updateDb((db) => {
      const character = findCharacter(db, Number(params.id));
      if (character.state === 'MEMORIALIZING') throw forbidden();
      db.characters = db.characters.filter((c) => c !== character);
    });
    return { message: 'delete character by id' };
  }),

  route('GET', '/animes/:id', ({ params }) => {
    const anime = readDb().animes.find((a) => a.animeId === Number(params.id));
    if (!anime) throw notFound('Anime not found');
    return { message: 'find anime', data: anime };
  }),
];
