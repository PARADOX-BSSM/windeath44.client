<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# apps/Memorial

## Purpose
windeath44의 핵심 앱. 추모관 검색·열람, 절, 추모글, 문서 수정 요청과 병합, 추모관 신청·심사를 담당하는 PDUI 기반 앱. `singleton: false`라서 여러 창을 열 수 있다.

## 구조

```
index.tsx      창. launchArgs로 처음 보여줄 화면을 정한다
Views.ts       화면 목록(14개)과 위치 타입 MemorialLocation
Script.ts      hooks/를 모아 모델로 만든다. 위젯은 useMemorialModel('bow')처럼 꺼낸다
hooks/         기능별 상태. 자기 화면이 열려 있을 때만 불러온다
Widgets/       화면 조각. Common.tsx에 함께 쓰는 것(본문, 편집기, 비교, 프로필)
Pages/         화면 배치(.pdui.json)
api.ts         여러 API를 합치는 함수
diff.ts        줄 비교와 충돌 표기 해석
```

| 화면 | 내용 |
|------|------|
| `menu` `search` `viewer` `bow` | 메뉴, 검색, 추모관, 절 |
| `commit` `history` `revision` | 문서 수정, 수정 기록, 기록 하나 |
| `chief` `requests` `request` `conflict` | 내 추모관, 수정 요청 목록·상세, 충돌 해결 |
| `apply` `applications` `application` | 신청서, 신청 목록·상세(심사) |

## For AI Agents

- 새 창으로 열기는 `context.openWindow(title, location)`, 같은 창에서 이동은 `context.nav.go(location)`.
- 데이터를 바꾼 뒤에는 `context.notifyChanged()`를 부른다. 열려 있는 모든 추모관 창이 새로 고친다.
- 새 화면: `Pages/`에 JSON → `Views.ts`의 `pages`에 추가 → 위젯 작성.
- 본문 문법(`Widgets/parseContent.tsx`)은 정해진 태그만 해석한다. 사용자가 쓴 HTML을 그대로 넣지 않는다. 동영상은 유튜브만 허용한다.

<!-- MANUAL: -->
