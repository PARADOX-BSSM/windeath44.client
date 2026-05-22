<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# services

## Purpose
외부 API 통신과 앱 시작 로직을 담당하는 서비스 레이어. 앱 컴포넌트에서 직접 HTTP 요청을 만들지 않고 반드시 이 레이어를 통한다.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `api/` | HTTP API 클라이언트 및 도메인별 API 함수 — see `api/AGENTS.md` |
| `startup/` | 앱 초기화 로직 (인증 상태 복원 등) |

## For AI Agents

### Working In This Directory
- 새 API 함수는 반드시 `api/` 아래 도메인 디렉토리에 추가.
- 인증이 필요한 엔드포인트 → `api/client.ts` (axios 인스턴스, 자동 Authorization 헤더)
- 인증 불필요 공개 엔드포인트 → `api/publicClient.ts`
- 직접 `fetch()` 사용 금지 — axios 클라이언트만 사용.

<!-- MANUAL: -->
