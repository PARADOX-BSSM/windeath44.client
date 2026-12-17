<!-- Parent: ../AGENTS.md -->
<!-- Updated: 2026-12-17 -->

# services/mock — 로컬 백엔드

## Purpose
운영이 끝난 서버를 대신해 브라우저 안에서 API에 응답한다. axios adapter로 연결되어 있어 앱과 `services/api/`는 실제 서버와 같은 방식으로 호출한다. 응답 형식과 규칙은 `PARADOX-BSSM/windeath44.server.*` 저장소를 따른다.

## Key Files

| File | Description |
|------|-------------|
| `index.ts` / `http.ts` | axios adapter와 라우터, 로그인 확인 |
| `db.ts` | LocalStorage(`windeath44:local-db`) 읽기·쓰기 |
| `crypto.ts` | 비밀번호 PBKDF2, 이메일·토큰·인증코드 해시 |
| `seed.ts` / `seedContent.ts` | 처음 실행할 때 넣는 견본. 추모관 12개·신청 3개는 실제 애니메이션 캐릭터(나이·사인·사망일은 확인된 값만, 모르는 나이는 `null`), 사용자는 가상. 사망일은 그 죽음이 처음 공개된 날 |
| `merge.ts` | 추모관 문서 비교와 충돌 표기 |
| `routes/` | 도메인별 엔드포인트 |

## 지켜야 할 것
- 비밀번호, 이메일, 토큰, 인증코드의 **원문을 저장하지 않는다.** `mock.test.ts`가 검사한다.
- 보안 경계가 아니다. 같은 브라우저를 쓰는 사람은 저장된 내용을 지우거나 고칠 수 있다.
- 데이터는 브라우저마다 따로이며 다른 기기와 공유되지 않는다.

## 서버와 다른 점
- 그 브라우저에서 처음 가입한 계정이 운영자(ADMIN)가 된다. 신청을 승인할 사람이 따로 없기 때문이다.
- 인증 메일은 화면의 「로컬 메일함」(`apps/LocalMail`)으로 전달한다.

<!-- MANUAL: -->
