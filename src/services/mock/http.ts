import axios, { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { getCookie } from '../api/cookie';
import { digest } from './crypto';
import { readDb } from './db';
import { ApiError, badRequest, unauthorized } from './errors';
import type { LocalDb, UserRecord } from './types';

export interface RouteContext {
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
  /** 로그인하지 않았으면 401 */
  requireUser(): UserRecord;
  viewer(): UserRecord | null;
}

export interface RouteResult {
  message: string;
  data?: unknown;
  status?: number;
  headers?: Record<string, string>;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type Handler = (ctx: RouteContext) => RouteResult | Promise<RouteResult>;

export interface Route {
  method: Method;
  pattern: string;
  handler: Handler;
}

export const route = (method: Method, pattern: string, handler: Handler): Route => ({ method, pattern, handler });

// ── 요청 본문 읽기 ─────────────────────────────────────────────────────────

function field(body: unknown, key: string): unknown {
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>)[key] : undefined;
}

export function readString(body: unknown, key: string): string {
  const value = field(body, key);
  if (typeof value !== 'string') throw badRequest(`${key} is null`);
  return value;
}

export function readText(body: unknown, key: string, maxLength: number): string {
  const value = readString(body, key).trim();
  if (!value) throw badRequest(`${key} is empty`);
  if (value.length > maxLength) throw badRequest(`${key} is too long`);
  return value;
}

export function readNumber(body: unknown, key: string): number {
  const value = field(body, key);
  if (typeof value !== 'number' || !Number.isFinite(value)) throw badRequest(`${key} is null`);
  return value;
}

export function readOptionalNumber(body: unknown, key: string): number | null {
  const value = field(body, key);
  return typeof value === 'number' ? value : null;
}

export async function readImage(body: unknown, key: string): Promise<string> {
  const file = body instanceof FormData ? body.get(key) : null;
  if (!(file instanceof Blob)) throw badRequest(`${key} is null`);
  if (!file.type.startsWith('image/')) throw new ApiError(400, 'File upload failed');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new ApiError(500, 'File upload failed'));
    reader.readAsDataURL(file);
  });
}

export function queryNumber(query: URLSearchParams, key: string): number | null {
  const raw = query.get(key);
  if (raw === null || raw === '') return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw badRequest(`${key} is invalid`);
  return value;
}

export function queryNumbers(query: URLSearchParams, key: string): number[] {
  return [...query.getAll(key), ...query.getAll(`${key}[]`)]
    .flatMap((value) => value.split(','))
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);
}

// ── 페이지 ────────────────────────────────────────────────────────────────

/** id 내림차순 목록의 커서 페이지 (서버 CursorPage) */
export function cursorPage<T>(
  items: T[],
  idOf: (item: T) => number,
  cursorId: number | null,
  size: number,
): { hasNext: boolean; data: T[] } {
  const rest = cursorId === null ? items : items.filter((item) => idOf(item) < cursorId);
  return { hasNext: rest.length > size, data: rest.slice(0, size) };
}

// ── 라우팅 ────────────────────────────────────────────────────────────────

function matchPattern(pattern: string, path: string): Record<string, string> | null {
  const expected = pattern.split('/');
  const actual = path.split('/');
  if (expected.length !== actual.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < expected.length; i++) {
    if (expected[i].startsWith(':')) params[expected[i].slice(1)] = decodeURIComponent(actual[i]);
    else if (expected[i] !== actual[i]) return null;
  }
  return params;
}

function findViewer(db: LocalDb, authorization: string | null): UserRecord | null {
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const accessHash = digest(token);
  const session = db.sessions.find((s) => s.accessHash === accessHash && s.accessExpiresAt > Date.now());
  // 서버 게이트웨이와 같이, 토큰을 보냈는데 만료됐으면 손님 취급이 아니라 401로 재발급을 유도한다.
  if (!session) throw unauthorized();
  return db.users.find((u) => u.userId === session.userId) ?? null;
}

function parseBody(data: unknown): unknown {
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch {
    throw badRequest('Malformed body');
  }
}

/** 로딩 상태가 자연스럽게 보이도록 실제 네트워크 정도의 지연을 둔다. */
const latency = () => (import.meta.env.MODE === 'test' ? 0 : 30 + Math.random() * 50);

export function createRequestHandler(routes: Route[]) {
  return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const url = new URL(axios.getUri(config));
    const method = (config.method ?? 'get').toUpperCase();
    const headers = AxiosHeaders.from(config.headers);

    const respond = (status: number, data: unknown, extraHeaders: Record<string, string> = {}): AxiosResponse => ({
      // 앱이 응답을 고쳐도 저장소에 영향을 주지 않도록 복사본을 준다.
      data: JSON.parse(JSON.stringify(data)),
      status,
      statusText: String(status),
      headers: new AxiosHeaders(extraHeaders),
      config,
      request: null,
    });

    const fail = (error: ApiError): never => {
      const response = respond(error.status, { status: error.status, message: error.message, ...error.extra });
      throw new AxiosError(
        `Request failed with status code ${error.status}`,
        error.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
        config,
        null,
        response,
      );
    };

    const delay = latency();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));

    try {
      for (const { method: routeMethod, pattern, handler } of routes) {
        if (routeMethod !== method) continue;
        const params = matchPattern(pattern, url.pathname);
        if (!params) continue;

        const authorization = headers.get('Authorization');
        const viewer = () => findViewer(readDb(), typeof authorization === 'string' ? authorization : null);
        const result = await handler({
          params,
          query: url.searchParams,
          body: parseBody(config.data),
          viewer,
          requireUser: () => {
            const user = viewer();
            if (!user) throw unauthorized();
            return user;
          },
        });
        return respond(result.status ?? 200, { message: result.message, data: result.data ?? null }, result.headers);
      }
      throw new ApiError(404, `No local route: ${method} ${url.pathname}`);
    } catch (error) {
      if (error instanceof ApiError) return fail(error);
      throw error;
    }
  };
}

export const readRefreshToken = (): string | null => getCookie('refreshToken');
