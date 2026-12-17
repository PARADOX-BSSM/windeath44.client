<!-- Parent: ../../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# windeath44.frontend

## Purpose
windeath44 프로덕션 웹 애플리케이션. `@windeath44/core` OS 레이어 위에서 동작하는 추모관 서비스. Windows XP 레트로 핑크 UI로 구현된 데스크톱 셸과 휴대폰용 모바일 셸을 포함한다. SSR을 지원한다.

실제 백엔드는 더 이상 운영되지 않는다. 기본값인 **로컬 모드**에서는 브라우저 안의 로컬 백엔드(`src/services/mock/`)가 LocalStorage로 응답한다 — see `src/services/mock/AGENTS.md`

## Key Files

| File | Description |
|------|-------------|
| `vite.config.ts` | Vite 빌드 설정 — React 플러그인, 경로 alias |
| `wrangler.jsonc` | Cloudflare Workers 배포 설정 — `dist`를 정적 자산으로 올림. `name`은 대시보드의 Worker 이름과 같아야 한다 |
| `index.html` | 클라이언트 진입 HTML |
| `server.ts` | SSR 서버 (tsx로 실행) |
| `tsconfig.json` | TypeScript 설정 (strict mode) |
| `.env` / `.env.local` | 환경변수 — API URL 등 (`.env.local`은 gitignore) |
| `package.json` | 의존성: `@windeath44/core`, `axios`, React 18 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `src/` | 애플리케이션 소스 — see `src/AGENTS.md` |
| `public/` | 정적 에셋 (아이콘, 폰트, 배경) |
| `docs/` | 프론트엔드 개발 참고 문서 (API 클라이언트, 위젯 패턴 등) |
| `dist/` | 빌드 출력물 (gitignore) |

## For AI Agents

### Working In This Directory
- 새 앱 추가 전 `../../docs/guides/app-architecture.md` 필독.
- `@windeath44/core` API는 `../../docs/api/` 레퍼런스 사용.
- `VITE_API_MODE=remote`로 빌드하면 로컬 백엔드 대신 `VITE_SERVER`의 실제 서버로 요청한다.
- 환경변수 필요 시 `.env` 파일 확인. 새 변수는 `.env`에 추가하되 비밀값은 `.env.local`에.

### Testing Requirements
```bash
pnpm typecheck     # TypeScript 타입 체크
pnpm test          # Vitest 테스트
pnpm dev           # Vite dev server (브라우저 확인)
pnpm dev:ssr       # SSR dev server
```

### Common Patterns
- 모든 앱은 `src/apps/<AppName>/index.tsx`에서 `appManifest` export.
- 전역 스타일은 `src/styles/`에 CSS 파일로 분리.
- 재사용 UI 컴포넌트는 `src/widgets/`에 추가.

## Dependencies

### Internal
- `packages/core` (`@windeath44/core`) — OS 아키텍처 레이어

### External
- React 18, react-dom
- axios — HTTP 클라이언트
- `@noble/hashes` — 로컬 백엔드의 비밀번호·토큰 해시 (HTTPS가 아닌 주소에서도 동작)
- `diff-match-patch` — 추모관 문서 비교·병합
- Vite — 번들러
- Vitest + Testing Library — 테스트

<!-- MANUAL: -->
