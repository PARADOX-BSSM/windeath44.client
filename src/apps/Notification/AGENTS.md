<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps/Notification

## Purpose
알림 센터 앱. 시스템 알림 목록 조회 및 상세 보기를 제공하는 PDUI 기반 앱.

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
- `src/data/notifications.ts` — 알림 상수 데이터

### External
- `@windeath44/core/notifications` — useNotifications

<!-- MANUAL: -->
