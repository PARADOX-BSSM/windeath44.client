<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# apps/MyComputer

## Purpose
프로필(이름·사진) 수정과 최근 방문한 추모관, 상주로 있는 추모관을 보여주는 PDUI 기반 앱.

- 추모관은 `useLaunchApp()`으로 `app.memorial`을 열어 보여준다.
- 프로필을 바꾸면 `auth:refresh`를 publish해 다른 앱에 알린다.
- 사진 자르기는 공용 `widgets/ImageCropper.tsx`를 쓴다.

<!-- MANUAL: -->
