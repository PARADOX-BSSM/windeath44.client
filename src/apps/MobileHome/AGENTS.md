<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# apps/MobileHome

## Purpose
휴대폰에서 바탕화면·작업표시줄·설이를 대신하는 셸. 화면 구성은 `windeath44.client.mobile.legacy`를 따르고, 창 관리자와 앱은 데스크톱과 같은 것을 쓴다.

| File | Description |
|------|-------------|
| `index.tsx` | 첫 화면 |
| `Script.ts` | 오늘의 추모관·순위 불러오기, 앱 실행 |
| `useHistoryBack.ts` | 브라우저의 뒤로 가기로 맨 위 창을 되돌리거나 닫는다 |

## 동작
- `services/device/mobile.ts`가 **주 입력이 터치이고 화면이 작을 때만** 모바일로 본다. PC에서 창을 줄여도 바뀌지 않는다.
- 창을 전체 화면으로 펼치는 것은 CSS(`styles/mobile.css`)다. `Discover`가 `<html>`에 `data-mobile`을 붙인다.
- 잠금 화면 없이 손님으로 시작하고, 로그인은 원할 때 한다.
- 창 안에서 되돌아갈 화면이 있으면 `useBackHandler(depth, back)`로 알린다.

<!-- MANUAL: -->
