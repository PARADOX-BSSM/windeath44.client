# API Client 가이드

`services/api/` 디렉토리의 HTTP 클라이언트 사용 규칙.

---

## 핵심 규칙: 공유 Axios 인스턴스 사용

**반드시** `client.ts`에서 내보내는 `api` 인스턴스를 사용해야 합니다.
raw `axios`를 직접 import하여 사용하지 마세요.

### 올바른 사용

```typescript
import api from '../client';

export const fetchUser = async () => {
  const response = await api.get('/users/profile');
  return response.data.data;
};
```

### 잘못된 사용 (금지)

```typescript
import axios from 'axios';
import { apiUrls } from '../config';

// ❌ raw axios 사용 금지 — withCredentials, 인터셉터, 토큰 갱신이 적용되지 않음
export const fetchUser = async () => {
  const response = await axios.get(`${apiUrls.user}/profile`);
  return response.data.data;
};
```

---

## 이유

공유 `api` 인스턴스(`client.ts`)는 다음 기능을 제공합니다:

| 기능 | 설명 |
|------|------|
| `baseURL` | 환경변수(`VITE_SERVER`, `VITE_API_PROTOCOL`) 기반 자동 설정 |
| `withCredentials: true` | CORS 요청 시 쿠키/인증 정보 전송 |
| **요청 인터셉터** | `access_token` 쿠키를 `Authorization: Bearer` 헤더에 자동 첨부 |
| **401 응답 인터셉터** | 토큰 만료 시 자동으로 `/auth/reissue` 호출 후 원래 요청 재시도 |
| **디버그 로깅** | `VITE_ENABLE_DEBUG=true` 시 요청/응답 로그 출력 |

raw `axios`를 사용하면 위 기능이 **모두 누락**되어:
- CORS 에러 발생 (`withCredentials` 미설정)
- 인증 토큰 미첨부로 403 에러
- 토큰 만료 시 자동 갱신 불가

---

## 로컬 모드와 원격 모드

실제 서버의 운영이 끝나 기본값은 로컬 모드다. 호출하는 코드는 두 모드에서 같다.

| `VITE_API_MODE` | 동작 |
|------|------|
| `local` (기본값) | `services/mock/`이 axios adapter로 응답하고 LocalStorage에 저장. 네트워크 요청 없음 |
| `remote` | `VITE_API_PROTOCOL` + `VITE_SERVER`의 서버로 요청 |

새 엔드포인트를 쓰려면 `services/mock/routes/`에도 같은 경로를 추가한다.

---

## 경로 작성 방법

`api` 인스턴스는 `baseURL`(`https://prod.windeath44.wiki/api`)이 이미 설정되어 있으므로,
**경로는 baseURL 이후부터** 작성합니다.

```typescript
// config.ts의 apiUrls 대신 상대 경로 사용
api.get('/users/profile');        // → https://prod.windeath44.wiki/api/users/profile
api.get('/animes/characters/1');  // → https://prod.windeath44.wiki/api/animes/characters/1
api.post('/auth/login', data);   // → https://prod.windeath44.wiki/api/auth/login
```

---

## 파일 구조

```
services/api/
├── client.ts       # 공유 axios 인스턴스 (반드시 이것을 import)
├── config.ts       # baseURL, apiUrls, apiConfig 설정
├── transport.ts    # 로컬 모드 연결
├── errors.ts       # 오류 안내 문구
├── cookie.ts       # 쿠키 유틸 (getCookie, setCookie, deleteCookie)
├── user/index.ts   # 사용자 API
├── anime/index.ts  # 애니메이션/캐릭터 API
├── auth.ts         # 인증 API
├── memorial/       # 메모리얼 API
└── notification/   # 알림 API
```

---

## 체크리스트

새 API 파일을 만들 때:

- [ ] `import api from '../client'` 사용
- [ ] `import axios from 'axios'` 사용하지 않았는지 확인
- [ ] `import { apiUrls } from '../config'` 사용하지 않았는지 확인 (상대 경로로 대체)
- [ ] `/endpoint` 형태의 상대 경로 사용
