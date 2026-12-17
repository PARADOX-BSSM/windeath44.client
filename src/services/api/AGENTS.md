<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# services/api

## Purpose
HTTP API 클라이언트와 도메인별 API 함수. axios 기반이며 인증(자동 Bearer 토큰, 401 자동 재발급)을 처리한다.

## Key Files

| File | Description |
|------|-------------|
| `client.ts` | 인증 axios 인스턴스 — 자동 Authorization 헤더, 401 시 토큰 재발급 |
| `publicClient.ts` | 비인증 axios 인스턴스 — 공개 엔드포인트용 |
| `config.ts` | API URL, timeout, debug 플래그, 로컬·원격 모드(`isLocalMode`) |
| `transport.ts` | 로컬 모드에서 로컬 백엔드 adapter를 연결 |
| `auth.ts` | 로그인·가입·계정 찾기 |
| `errors.ts` | `getApiStatus`, `describeApiError(error, 기본 문구)` — 서버 메시지를 안내 문구로 변환 |
| `cookie.ts` | `getCookie` / `setCookie` / `deleteCookie` 유틸리티 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `memorial/` | 추모관 API — `index.ts`, `application.ts`, `comments.ts` |
| `notification/` | 알림 API |
| `user/` | 사용자 API |
| `anime/` | 애니메이션/미디어 API |

## For AI Agents

### Working In This Directory
- 인증 필요 → `import api from './client'`
- 인증 불필요 → `import publicApi from './publicClient'`
- 새 도메인 API: 해당 도메인 디렉토리에 함수 추가, 없으면 새 디렉토리 생성 후 `index.ts` 작성.
- 직접 `fetch()` 또는 `axios.create()` 사용 금지 — 항상 이 두 클라이언트 사용.
- 환경변수: `VITE_API_MODE`(`local` 기본값 / `remote`), `VITE_API_PROTOCOL`, `VITE_SERVER` — `.env` 파일에서 설정.

### Common Patterns
```typescript
import api from '../../services/api/client';
import publicApi from '../../services/api/publicClient';

// 인증 필요
export const getMyData = async (id: number) => {
  const res = await api.get(`/my-resource/${id}`);
  return res.data;
};

// 공개 엔드포인트
export const getPublicData = async () => {
  const res = await publicApi.get('/public-resource');
  return res.data;
};
```

<!-- MANUAL: -->
