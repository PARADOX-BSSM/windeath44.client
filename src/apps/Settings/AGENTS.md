<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# apps/Settings

## Purpose
화면 비율, 설이, 시작할 때 공지 표시, 회원 탈퇴, 로컬 데이터 초기화를 다루는 PDUI 기반 앱.

- 값은 `services/settings/settings.ts`에 있고, 다른 앱은 `useSettings()`로 읽는다.
- 모바일에서 효과가 없는 항목은 `SettingsDesktopOnly`, 실제 서버에서 필요 없는 항목은 `SettingsLocalOnly`로 감싼다.

<!-- MANUAL: -->
