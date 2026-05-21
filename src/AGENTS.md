<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# windeath44.frontend — src

## Purpose
프론트엔드 애플리케이션의 모든 소스 코드. OS 부트 시퀀스, 10개의 Desktop 앱, XP 스타일 위젯 라이브러리, API 클라이언트, 전역 스타일로 구성된다.

## Key Files

| File | Description |
|------|-------------|
| `entry-client.tsx` | 클라이언트 진입점 — React DOM hydrate/render |
| `entry-server.tsx` | SSR 서버 진입점 — renderToString |
| `main.tsx` | 루트 React 컴포넌트 — Provider 트리 조립 |
| `index.css` | 전역 CSS 진입점 (styles/ 파일들을 import) |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `apps/` | Desktop 앱 10개 — each exports `appManifest` — see `apps/AGENTS.md` |
| `boot/` | 부트 시퀀스 — BootLoader, 앱 등록 — see `boot/AGENTS.md` |
| `widgets/` | XP 스타일 재사용 UI 컴포넌트 라이브러리 — see `widgets/AGENTS.md` |
| `services/` | API 클라이언트 (axios), 쿠키 헬퍼 — see `services/AGENTS.md` |
| `styles/` | 전역 CSS 파일 모음 — see `styles/AGENTS.md` |
| `data/` | 정적 데이터/상수 |
| `test/` | 테스트 유틸리티 — renderWithProviders, setup |

## For AI Agents

### Working In This Directory
- 새 앱: `apps/` 아래에 디렉토리 생성, `../../docs/guides/app-architecture.md` 참고.
- 새 재사용 컴포넌트: `widgets/`에 추가 후 `widgets/index.ts`에 barrel export.
- 새 API 함수: `services/api/` 아래 적절한 도메인 파일에 추가.

### Testing Requirements
```bash
pnpm typecheck   # 타입 체크
pnpm test        # Vitest
pnpm dev         # 브라우저로 UI 확인
```

## Dependencies

### Internal
- `@windeath44/core/*` — 모든 OS 기능 (KernelProvider, useWindowManager 등)

### External
- axios — API 클라이언트
- React 18

<!-- MANUAL: -->
