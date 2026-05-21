<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps/Memorial

## Purpose
windeath44의 핵심 앱. 추모관 서비스의 메인 기능을 제공하는 PDUI 기반 대형 앱. 17개 뷰와 GitHub PR/commit 연동, 방명록, 검색, 관리 기능을 포함한다. `singleton: false`로 여러 인스턴스 실행 가능.

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | appManifest (`id: 'app.memorial'`) + 진입점 컴포넌트 |
| `MemorialApp.tsx` | 메인 앱 컴포넌트 (index.tsx에서 분리된 복잡도 처리) |
| `Views.ts` | `MemorialView` 타입 + 17개 뷰 config (`memorialViewConfig`) |
| `Script.ts` | `useMemorialScript` 훅 — 전체 상태, API 호출, 핸들러 |
| `Widgets.tsx` | 추모관 전용 커스텀 위젯 PDUI 등록 |
| `api.ts` | 추모관 전용 API 함수 |
| `parseCustomContent.ts` | 커스텀 콘텐츠 파싱 유틸리티 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Pages/` | 17개 PDUI JSON 뷰 정의 파일 |

## Views (17개)

| View | 파일 | 설명 |
|------|------|------|
| `menu` | `menu.pdui.json` | 추모관 메인 메뉴 |
| `viewer` | `viewer.pdui.json` | 추모관 조회 |
| `preview` | `preview.pdui.json` | 미리보기 |
| `search` | `search.pdui.json` | 검색 |
| `apply` | `apply.pdui.json` | 추모관 신청 |
| `bow` | `bow.pdui.json` | 추모 (절하기) |
| `commit` | `commit.pdui.json` | 커밋 내역 |
| `history` | `history.pdui.json` | 히스토리 |
| `prManager` | `prManager.pdui.json` | PR 관리 |
| `prDetail` | `prDetail.pdui.json` | PR 상세 |
| `prPreview` | `prPreview.pdui.json` | PR 미리보기 |
| `chief` | `chief.pdui.json` | 관리자 뷰 |
| `applicationList` | `applicationList.pdui.json` | 신청 목록 |
| `applicationViewer` | `applicationViewer.pdui.json` | 신청 조회 |
| `applicationEdit` | `applicationEdit.pdui.json` | 신청 수정 |
| `conflictResolve` | `conflictResolve.pdui.json` | 충돌 해결 |
| `loading` | `loading.pdui.json` | 로딩 화면 |

## For AI Agents

### Working In This Directory
- 새 뷰 추가 시: `Pages/` PDUI JSON 생성 → `Views.ts` `MemorialView` 타입에 추가 → `memorialViewConfig`에 추가 → `Script.ts`에 해당 뷰 핸들러/데이터 추가.
- `Script.ts`가 매우 크다면 뷰별 하위 훅으로 분리 가능.
- `api.ts` vs `services/api/memorial/`: 이 앱에서만 쓰는 API는 `api.ts`에, 여러 앱이 공유하는 API는 `services/api/memorial/`에.
- PDUI 바인딩 데이터: `_` 접두어 사용 (`_items`, `_loading`).

## Dependencies

### Internal
- `src/services/api/memorial/` — 공통 추모관 API
- `src/widgets/` — XP 스타일 위젯
- `api.ts` — 앱 전용 API

### External
- `@windeath44/core/pdui` — PduiRenderer, PduiParser
- `@windeath44/core/router` — ViewManagerProvider, useViewManager
- `@windeath44/core/window` — useWindowManager

<!-- MANUAL: -->
