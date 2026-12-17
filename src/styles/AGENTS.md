<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-22 | Updated: 2026-12-17 -->

# styles

## Purpose
전역 CSS 파일 모음. 각 파일이 특정 컨텍스트의 스타일을 담당한다. `src/index.css`에서 모두 import된다.

## Key Files

| File | Description |
|------|-------------|
| `base.css` | 전역 reset, body, 기본 요소 스타일 |
| `fonts.css` | 커스텀 폰트 선언 (Galmuri, DOSIyagi) — `public/fonts/` 파일 참조 |
| `desktop.css` | 데스크톱 배경화면, 바탕화면 레이아웃 |
| `window.css` | 윈도우 프레임, 타이틀바, 버튼 스타일 |
| `taskbar.css` | 작업표시줄 스타일 |
| `notifications.css` | 알림 토스트/패널 스타일 |
| `context-menu.css` | 우클릭 컨텍스트 메뉴 스타일 |
| `pdui.css` | PDUI 렌더러 기본 레이아웃 스타일 |
| `memorial.css` | 추모관 앱 |
| `mobile.css` | 모바일 셸 — `[data-mobile]`에서만 적용 |

## For AI Agents

### Working In This Directory
- CSS 변수(토큰)는 `src/widgets/tokens.ts`와 `base.css`에서 정의 — 직접 색상값 하드코딩 금지.
- 새 전역 스타일 추가 시 새 CSS 파일 생성 후 `src/index.css`에 import 추가.
- 컴포넌트별 스타일은 여기가 아닌 해당 컴포넌트 파일 안에 인라인 또는 CSS 모듈로.
- 폰트: Galmuri11(본문), Galmuri14(제목), DOSIyagiBoldface(특수 레트로 텍스트).

<!-- MANUAL: -->
