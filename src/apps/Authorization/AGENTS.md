<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps/Authorization

## Purpose
인증 서비스 앱. `autoStart: true`, `renderMode: 'hidden'`, `singleton: true`로 부트 시 자동 시작되며 UI를 직접 렌더링하지 않는다. 대신 로그인/회원가입 등 인증 플로우가 필요할 때 `WindowManager`로 팝업 창을 열거나 IPC로 인증 상태를 브로드캐스트한다.

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | appManifest (`id: 'service.authorization'`) + 서비스 진입점 |
| `Script.ts` | 인증 상태 관리, 토큰 처리, IPC 이벤트 발행 |
| `Views.ts` | 인증 뷰 타입 + PDUI 뷰 config |
| `Widgets.tsx` | 인증 전용 위젯 등록 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Pages/` | 인증 PDUI JSON — login, signup, findId, findPassword, profileSelect |

## For AI Agents

### Working In This Directory
- 인증 상태가 필요한 다른 앱은 직접 import 금지 — IPC(`'auth:login'`, `'auth:logout'` 등)로만 통신.
- 토큰은 쿠키(`access_token`)에 저장 — `services/api/cookie.ts` 유틸리티 사용.
- 로그인 성공 시 `kernel.bus.publish('auth:success', pid, { userId })` 패턴으로 브로드캐스트.
- 이 서비스는 항상 실행 중 — 다른 앱에서 인증 요청 시 IPC로 창 표시 트리거.

## Dependencies

### Internal
- `src/services/api/user/` — 로그인/회원가입 API

### External
- `@windeath44/core/react` — useIPCSubscribe, useIPCPublish

<!-- MANUAL: -->
