<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# apps/Authorization

## Purpose
인증 서비스 (`service.authorization`). 화면 없이 항상 실행되며, 로그인 상태를 `auth:state`로 알리고 필요할 때 로그인 창을 연다.

| File | Description |
|------|-------------|
| `index.tsx` | 로그인 상태와 창 관리, IPC 처리 |
| `Script.ts` | 로그인·가입·계정 찾기 폼 |
| `Pages/` | login, signup, findId, findPassword, profileSelect |

## 동작
- 데스크톱: 로그인하거나 손님으로 입장할 때까지 바탕화면을 숨긴다(`locked`). 저장된 로그인이 있으면 사용자 선택 화면이 나온다.
- 모바일: 잠금 화면 없이 바로 첫 화면으로 들어간다.
- 다른 앱은 `useSession()`으로 상태를 읽고, `auth:show` / `auth:logout` / `auth:refresh`를 publish한다.
- 토큰은 쿠키에 두고 `services/api/auth.ts`만 다룬다.

<!-- MANUAL: -->
