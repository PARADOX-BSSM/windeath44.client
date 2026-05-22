<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-05-22 -->

# apps/Memorial

## Purpose
windeath44의 핵심 앱. 추모관 서비스의 메인 기능을 제공하는 PDUI 기반 대형 앱. 17개 뷰와 GitHub PR/commit 연동, 방명록, 검색, 관리 기능을 포함한다. `singleton: false`로 여러 인스턴스 실행 가능.

## Key Files

| File | Description |
|------|-------------|
| `index.tsx` | appManifest (`id: 'app.memorial'`) + `MemorialMenu` — 데스크톱에서 실행되는 메뉴 창 |
| `SubWindow.tsx` | `MemorialSubWindow` — 서브 창 렌더러. index.tsx의 `openMemorialWindow`가 `wm.open()`의 `children`으로 주입 |
| `Views.ts` | `MemorialView` 타입 + 두 개의 뷰 config: `menuViewConfig`(메뉴 창), `memorialViewConfig`(서브 창) |
| `Script.ts` | `useMemorialScript` 훅 — 전체 상태, API 호출, 핸들러 (두 창이 공유) |
| `api.ts` | HTTP 데이터 접근 함수 (React 없음, 순수 async 함수) |
| `Widgets.tsx` | 추모관 전용 커스텀 위젯 PDUI 등록 |
| `parseCustomContent.ts` | 커스텀 콘텐츠 파싱 유틸리티 |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `Pages/` | 메뉴 창 PDUI (`menu.pdui.json`) |
| `Pages/sub/` | 서브 창 PDUI — 16개 콘텐츠 뷰 |

## 이중 창 패턴 (Dual-Window Pattern)

Memorial 앱은 두 개의 독립적인 창 컨텍스트로 동작한다:

| 컨텍스트 | 파일 | ViewConfig | Pages |
|---------|------|-----------|-------|
| 메뉴 창 (데스크톱 런처) | `index.tsx` | `menuViewConfig` | `Pages/menu.pdui.json` |
| 서브 창 (콘텐츠 뷰어) | `SubWindow.tsx` | `memorialViewConfig` | `Pages/sub/*.pdui.json` |

서브 창은 `index.tsx`의 `openMemorialWindow(view, memorialId?, characterId?)`로 열린다.

## 레이어 분리

```
api.ts        ← 데이터 접근 계층 (HTTP, 순수 함수)
Script.ts     ← 상태 관리 계층 (React 훅, api.ts 조합)
index.tsx     ← 런처 창 (메뉴만 렌더링, 서브 창 열기)
SubWindow.tsx ← 콘텐츠 창 (Script.ts 결과 렌더링)
```

## Views (17개)

**메뉴 창** (`menuViewConfig` / `Pages/`):

| View | 파일 | 설명 |
|------|------|------|
| `menu` | `menu.pdui.json` | 추모관 메인 메뉴 |

**서브 창** (`memorialViewConfig` / `Pages/sub/`):

| View | 파일 | 설명 |
|------|------|------|
| `viewer` | `viewer.pdui.json` | 추모관 조회 |
| `search` | `search.pdui.json` | 검색 |
| `apply` | `apply.pdui.json` | 추모관 신청 |
| `preview` | `preview.pdui.json` | 미리보기 |
| `commit` | `commit.pdui.json` | 커밋 내역 |
| `history` | `history.pdui.json` | 히스토리 |
| `chief` | `chief.pdui.json` | 관리자 뷰 |
| `prManager` | `prManager.pdui.json` | PR 관리 |
| `prDetail` | `prDetail.pdui.json` | PR 상세 |
| `prPreview` | `prPreview.pdui.json` | PR 미리보기 |
| `conflictResolve` | `conflictResolve.pdui.json` | 충돌 해결 |
| `bow` | `bow.pdui.json` | 추모 (절하기) |
| `applicationList` | `applicationList.pdui.json` | 신청 목록 |
| `applicationViewer` | `applicationViewer.pdui.json` | 신청 조회 |
| `applicationEdit` | `applicationEdit.pdui.json` | 신청 수정 |
| `loading` | `loading.pdui.json` | 로딩 화면 |

## For AI Agents

### Working In This Directory
- 새 **메뉴 창** 뷰 추가: `Pages/` PDUI JSON → `Views.ts` `menuViewConfig` 추가.
- 새 **서브 창** 뷰 추가: `Pages/sub/` PDUI JSON → `Views.ts` `MemorialView` 타입 + `memorialViewConfig` 추가 → `Script.ts`에 핸들러/데이터 추가.
- `api.ts` vs `services/api/memorial/`: 이 앱에서만 쓰는 API는 `api.ts`에, 여러 앱이 공유하는 API는 `services/api/memorial/`에.
- PDUI 바인딩 데이터: `_` 접두어 사용 (`_items`, `_loading`).

## Dependencies

### Internal
- `src/services/api/memorial/` — 공통 추모관 API
- `src/widgets/` — XP 스타일 위젯
- `api.ts` — 앱 전용 HTTP 함수

### External
- `@windeath44/core/pdui` — PduiRenderer, PduiParser
- `@windeath44/core/router` — ViewManagerProvider, useViewManager
- `@windeath44/core/window` — useWindowManager

<!-- MANUAL: -->
