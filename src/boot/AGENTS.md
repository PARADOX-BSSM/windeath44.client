<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# boot

## Purpose
애플리케이션 부트 시퀀스. `BootLoader.tsx`가 Provider를 조립하고, 앱을 찾아 등록하고, 셸을 띄운다.

## 동작
- `src/apps/**/index.tsx`의 `appManifest`를 `import.meta.glob`으로 모은다. 새 앱을 따로 등록할 필요가 없다.
- `renderMode`: `shell`(바탕화면·작업표시줄·설이·모바일 홈), `hidden`(서비스), 그 외는 창.
- `shellRole: 'mobile-home'`은 모바일에서만, 나머지 셸은 데스크톱에서만 그린다.
- 앱 실행은 `app:launch` 한 곳에서 처리한다. 창을 모두 닫은 프로세스는 종료한다.
- 로그인 화면을 지나기 전(`locked`)에는 바탕화면을 숨긴다. 로그아웃하면 열린 창을 모두 닫는다.
- `autoStart: true`인 창 앱은 데스크톱에 들어갈 때 열린다. (설정에서 끌 수 있다)

## 주의
- `useWindowManager()`의 함수는 창 목록이 바뀔 때마다 새로 만들어진다. `useEffect` 의존성에 넣으면 창을 열 때마다 효과가 다시 실행되므로 ref로 쓴다.

<!-- MANUAL: -->
