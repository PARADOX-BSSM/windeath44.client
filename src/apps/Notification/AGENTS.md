<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# apps/Notification

## Purpose
공지사항 앱. 목록과 상세 보기를 제공하는 PDUI 기반 앱. 데스크톱에 들어갈 때 자동으로 열리며 설정에서 끌 수 있다.

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | appManifest + 진입점 |
| `Script.ts` | 알림 데이터 로딩 및 상태 관리 |
| `Views.ts` | 뷰 타입 config (list, detail) |
| `Widgets.tsx` | 알림 전용 위젯 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Pages/` | `list.pdui.json`, `detail.pdui.json` |

## Dependencies

### Internal
- `src/services/api/notification/` — 알림 API
- `src/data/notifications.ts` — 로컬 모드의 공지 내용

<!-- MANUAL: -->
