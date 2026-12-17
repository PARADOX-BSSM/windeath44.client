<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# services

## Purpose
외부 API 통신과, 앱끼리 직접 import하지 않고 함께 쓰는 기능을 담당하는 레이어.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `api/` | HTTP API 클라이언트와 도메인별 API 함수 — see `api/AGENTS.md` |
| `mock/` | 서버를 대신하는 로컬 백엔드 — see `mock/AGENTS.md` |
| `auth/` | `useSession()` 로그인 상태, `useRequireLogin()` 로그인 안내 |
| `device/` | `useIsMobile()` — 모바일 셸을 쓸 기기인지 판단 |
| `dialog/` | `useDialog()` — `alert(text)`, `await confirm({ text })` |
| `mail/` | 로컬 모드의 인증 메일 배달 (메모리에만 둔다) |
| `settings/` | `useSettings()` / `updateSettings()` |
| `startup/` | 시작 프로그램 등록·순서 |
| `window/` | `useLaunchApp()` 앱 실행, `fitWindow()` 창 배치, `useBackHandler()` 휴대폰의 뒤로 가기, `virtualDesktop` 가상 데스크탑(창마다 속한 데스크탑, 최대 5개) |

## Key Files

| File | Description |
|------|-------------|
| `useAsync.ts` | `useAsync(load, key, message, revision)` 불러오기 상태, `useDebounced` |
| `localData.ts` | 로컬 데이터 저장 키와 초기화 |
| `format.ts` / `image.ts` | 날짜 표기 / 파일 ↔ data URL |

## IPC

| 이벤트 | 내용 |
|------|------|
| `auth:state` | `{ isLoggedIn, user, locked }` — 직접 구독하지 말고 `useSession()` 사용 |
| `auth:show` | 로그인 창 열기. `{ view: 'signup' }`이면 회원가입 |
| `auth:logout` / `auth:refresh` | 로그아웃 / 내 정보 다시 불러오기 |
| `app:launch` | `{ appId, title?, args? }` — args는 앱 컴포넌트의 `launchArgs` |
| `alert:show` | 대화상자 — `useDialog()` 사용 |
| `memorial:changed` | 절·병합·승인 등으로 추모관 데이터가 바뀜 |

## For AI Agents

- 새 API 함수는 `api/` 아래 도메인 디렉토리에 추가하고, 로컬 모드에서도 동작하도록 `mock/routes/`에 같은 경로를 추가한다.
- 인증이 필요하면 `api/client.ts`, 아니면 `api/publicClient.ts`. 직접 `fetch()` 사용 금지.

<!-- MANUAL: -->
