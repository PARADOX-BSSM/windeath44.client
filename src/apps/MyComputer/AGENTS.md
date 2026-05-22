<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps/MyComputer

## Purpose
내 컴퓨터 앱. VFS를 통해 파일/디렉토리를 탐색하는 PDUI 기반 앱.

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | appManifest + 진입점 |
| `Script.ts` | 파일 탐색 상태 관리 |
| `Widgets.tsx` | 파일 탐색기 전용 위젯 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Pages/` | `main.pdui.json` — 파일 탐색기 레이아웃 |

## Dependencies

### External
- `@windeath44/core/vfs` — useFS (파일시스템 접근)

<!-- MANUAL: -->
