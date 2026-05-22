<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps

## Purpose
windeath44 데스크톱 환경에서 실행되는 10개의 애플리케이션. 각 앱은 독립 디렉토리를 가지며 `appManifest`를 export한다. **앱 생성/수정 전 `docs/guides/app-architecture.md` 필독.**

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Alert/` | 알림 다이얼로그 서비스 (autoStart, hidden) |
| `Authorization/` | 인증 서비스 — 로그인/회원가입/프로필선택 (autoStart, hidden, singleton) |
| `DesktopIconsManager/` | 데스크톱 아이콘 배치 관리 서비스 (autoStart, hidden) |
| `DesktopShell/` | 바탕화면 렌더링 (autoStart, hidden) |
| `Discover/` | 앱 탐색/마켓플레이스 |
| `Memorial/` | 핵심 추모관 앱 — 가장 복잡한 앱, PDUI 기반, 17개 뷰 |
| `MyComputer/` | 내 컴퓨터 — 파일 브라우저 |
| `Notification/` | 알림 센터 |
| `Settings/` | 앱 설정 |
| `Taskbar/` | 작업표시줄 서비스 (autoStart, hidden) |

## For AI Agents

### Working In This Directory
- **앱 간 직접 import 금지** — `apps/A`에서 `apps/B` import 절대 금지. IPC(`kernel.bus`)로만 통신.
- 각 앱은 `index.tsx`에서 `appManifest` 객체를 export해야 한다.
- `autoStart: true` 앱은 부트 시퀀스에서 자동 시작 → `boot/BootLoader.tsx`에서 등록.
- PDUI 기반 앱 구조: `index.tsx` + `Views.ts` + `Script.ts` + `Widgets.tsx` + `Pages/*.pdui.json`.
- 단순 앱(뷰 1~2개): `index.tsx` 단일 파일로 작성 가능.

### Testing Requirements
- 앱별 별도 테스트 파일 필요 시 `src/test/renderWithProviders.tsx` 사용.
- UI 변경 후 `pnpm dev` → 브라우저에서 직접 확인.

### Common Patterns
```typescript
// 최소 appManifest
export const appManifest = {
  id: 'app.my-app',
  name: 'MyApp',
  displayName: '내 앱',
  version: '0.1.0',
  kind: 'app' as const,
  renderMode: 'window' as const,
  singleton: true,
  autoStart: false,
  priority: 'normal' as const,
  icon: '/assets/apps/my-app.svg',
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 600 },
  windowPosition: { x: 100, y: 100 },
  get component() { return MyApp; },
};
```

## Dependencies

### Internal
- `src/widgets/` — XP 스타일 UI 컴포넌트
- `src/services/api/` — HTTP API 클라이언트

### External
- `@windeath44/core/react` — KernelProvider 훅
- `@windeath44/core/window` — useWindowManager
- `@windeath44/core/pdui` — PDUI 렌더러 (PDUI 기반 앱)

<!-- MANUAL: -->
