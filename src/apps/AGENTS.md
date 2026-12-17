<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# apps

## Purpose
windeath44 환경에서 실행되는 앱과 셸. 각 앱은 독립 디렉토리를 가지며 `appManifest`를 export한다. **앱 생성/수정 전 `docs/guides/app-architecture.md` 필독.**

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Alert/` | 알림 다이얼로그 서비스 (autoStart, hidden) |
| `Authorization/` | 인증 서비스 — 로그인/회원가입/프로필선택 (autoStart, hidden, singleton) |
| `DesktopIconsManager/` | 데스크톱 아이콘 배치 관리 서비스 (autoStart, hidden) |
| `DesktopShell/` | 바탕화면 렌더링 (autoStart, hidden) |
| `Discover/` | 화면 전체의 바탕 — 창을 그리고 화면 비율과 모바일 여부를 적용 (shell) |
| `LocalMail/` | 로컬 모드의 인증 메일을 창으로 보여주는 서비스 (hidden) |
| `Memorial/` | 핵심 추모관 앱 — 가장 복잡한 앱, PDUI 기반, 14개 뷰 |
| `MobileHome/` | 휴대폰의 첫 화면과 뒤로 가기 처리 (shell) |
| `MyComputer/` | 내 컴퓨터 — 프로필과 내 추모관 |
| `Notification/` | 공지사항 |
| `Seori/` | 바탕화면의 설이 — 데스크톱 전용 (shell) |
| `Settings/` | 앱 설정 |
| `Taskbar/` | 작업표시줄 서비스 (autoStart, hidden) |

## For AI Agents

### Working In This Directory
- **앱 간 직접 import 금지** — `apps/A`에서 `apps/B` import 절대 금지. IPC(`kernel.bus`)로만 통신.
- 각 앱은 `index.tsx`에서 `appManifest` 객체를 export해야 한다.
- 매니페스트는 `boot/BootLoader.tsx`가 자동으로 찾는다.
- 다른 앱 실행은 `useLaunchApp()`, 대화상자는 `useDialog()`, 로그인 상태는 `useSession()`을 쓴다.
- 창은 좁아질 수 있다. 화면이 아니라 창의 폭을 따르도록 `@container`로 배치를 바꾼다.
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
