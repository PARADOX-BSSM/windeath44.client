import { hmac } from '@noble/hashes/hmac.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

/**
 * crypto.subtle은 HTTPS·localhost에서만 존재한다.
 * LAN IP(http)로 접속하면 순수 JS 구현으로 대신하며, 느리기 때문에 반복 횟수를 낮춘다.
 * 사용한 횟수는 해시와 함께 저장하므로 검증에는 영향이 없다.
 */
const NATIVE_ITERATIONS = 600_000;
const FALLBACK_ITERATIONS = 150_000;

export interface PasswordHash {
  algorithm: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  hash: string;
}

export function randomHex(bytes: number): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

async function derive(password: string, saltHex: string, iterations: number): Promise<string> {
  const passwordBytes = new Uint8Array(utf8ToBytes(password));
  const salt = new Uint8Array(hexToBytes(saltHex));
  const subtle: SubtleCrypto | undefined = crypto.subtle;

  if (!subtle) {
    return bytesToHex(await pbkdf2Async(sha256, passwordBytes, salt, { c: iterations, dkLen: 32 }));
  }
  const key = await subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<PasswordHash> {
  const salt = randomHex(16);
  const iterations = crypto.subtle ? NATIVE_ITERATIONS : FALLBACK_ITERATIONS;
  return { algorithm: 'PBKDF2-SHA256', iterations, salt, hash: await derive(password, salt, iterations) };
}

export async function verifyPassword(password: string, stored: PasswordHash): Promise<boolean> {
  return (await derive(password, stored.salt, stored.iterations)) === stored.hash;
}

/** 충분히 긴 무작위 값(세션 토큰)용 해시 */
export function digest(value: string): string {
  return bytesToHex(sha256(utf8ToBytes(value)));
}

/** 이메일·인증코드처럼 추측 가능한 값은 브라우저마다 다른 키를 섞어 해싱한다. */
export function keyedDigest(key: string, value: string): string {
  return bytesToHex(hmac(sha256, hexToBytes(key), utf8ToBytes(value)));
}
