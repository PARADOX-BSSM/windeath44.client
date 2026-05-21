<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# boot

## Purpose
애플리케이션 부트 시퀀스. `BootLoader.tsx`가 `@windeath44/core` 커널을 초기화하고 모든 앱 매니페스트를 등록한다.

## Key Files

| File | Description |
|------|-------------|
| `BootLoader.tsx` | 커널 초기화, feature 배열 구성, 앱 등록, 부트 UI |

## For AI Agents

### Working In This Directory
- 새 앱(`appManifest`)을 추가하면 반드시 `BootLoader.tsx`에 등록해야 한다.
- `autoStart: true` 서비스는 커널이 시작되면 자동 spawn됨 — 여기서 등록 순서가 중요.
- `KernelProvider`의 `features` 배열 순서 = 초기화 순서.
- 이 파일 수정 후 `pnpm dev`로 부트 시퀀스 정상 동작 확인 필수.

## Dependencies

### Internal
- `src/apps/*/index.tsx` — 각 앱의 `appManifest`

### External
- `@windeath44/core/react` — KernelProvider
- `@windeath44/core/app-registry` — AppRegistryProvider

<!-- MANUAL: -->
