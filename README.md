# 최애의 사인 (windeath44) — 클라이언트

작품 속에서 세상을 떠난 애니메이션 캐릭터를 추모하는 웹 서비스입니다.
Windows XP를 닮은 핑크빛 레트로 데스크톱이 브라우저 안에서 돌아가고, 추모관·공지사항·설정 같은 기능이 그 위의 창으로 열립니다.

<p>
  <img src="docs/images/desktop.png" alt="데스크톱 화면: 힘멜의 추모관과 가상 데스크탑 버튼" width="640">
  <img src="docs/images/mobile.png" alt="휴대폰 화면: 추모관 검색 목록" width="180">
</p>

## 할 수 있는 일

- **추모관** — 캐릭터를 이름·작품·사인으로 찾아보고, 절을 올리고, 추모글과 답글을 남깁니다. 절을 많이 한 상위 3명이 상주가 됩니다.
- **문서 수정** — 추모관 본문은 누구나 고쳐서 수정 요청을 보낼 수 있고, 상주가 비교해 보고 병합합니다. 문장을 바꾼 요청은 충돌로 표시되어 직접 합칩니다.
- **추모관 신청** — 아직 추모관이 없는 캐릭터를 신청하면 운영자가 승인하거나 거절합니다. 다른 사람의 신청을 응원할 수도 있습니다.
- **바탕화면** — 창 이동·크기 조절·최소화, 시작 메뉴, 작업표시줄, 알림 토스트, 바탕화면의 설이, 가상 데스크탑(최대 5개).
- **휴대폰** — 터치 화면의 폭이 좁으면(640px 이하) 휴대폰용 첫 화면으로 바뀌고, 창은 화면을 꽉 채웁니다.

## 로컬 모드

실제 백엔드는 운영이 끝났습니다. 그래서 기본값인 **로컬 모드**에서는 서버 없이 브라우저 안의 로컬 백엔드(`src/services/mock/`)가 API에 응답하고, 모든 데이터를 LocalStorage(`windeath44:local-db`)에 저장합니다.

- 처음 열면 견본 추모관 12개와 신청 3개가 들어 있습니다. 실제 애니메이션 캐릭터이고, 나이·사인·사망일은 조사로 확인한 값만 썼습니다(사망일은 그 죽음이 처음 공개된 날, 알 수 없는 나이는 「미상」). 본문과 추모글은 새로 쓴 글이고 초상화는 직접 그린 픽셀 그림입니다. 캐릭터와 작품의 권리는 각 저작권자에게 있습니다.
- **처음 가입한 사람이 운영자**가 되어 추모관 신청을 승인할 수 있습니다.
- 인증 메일은 실제로 보내지 않고 **로컬 메일함** 창에 도착합니다.
- 처음 상태로 돌리려면 설정 → 「데이터 초기화」를 누릅니다.

## 실행

Node.js 20.19 이상(테스트에 쓰는 jsdom 기준)과 pnpm 10이 필요합니다.

이 저장소는 보통 [windeath44.client.workspace](https://github.com/PARADOX-BSSM/windeath44.client.workspace)의 `packages/frontend` 서브모듈로 씁니다. 작업 공간 루트에서:

```bash
pnpm install
pnpm dev:frontend    # http://localhost:5173
```

이 저장소만 받아서 실행해도 됩니다. 이때는 npm에 배포된 `@windeath44/core` 0.2.1을 내려받아 씁니다.

```bash
pnpm install
pnpm dev
```

### 스크립트

| 명령 | 하는 일 |
|------|---------|
| `pnpm dev` | Vite 개발 서버 |
| `pnpm build` | 타입 검사 후 프로덕션 빌드 (`dist/`) |
| `pnpm preview` | 빌드 결과 미리 보기 |
| `pnpm dev:ssr` | SSR 개발 서버 (`server.ts`) |
| `pnpm build:ssr` | SSR용 클라이언트·서버 빌드 |
| `pnpm typecheck` | TypeScript 타입 검사 |
| `pnpm test` | Vitest 테스트 |
| `pnpm test:watch` | 테스트 감시 모드 |

### 환경 변수

| 변수 | 기본값 | 설명 |
|------|--------|------|
| `VITE_API_MODE` | `local` | `remote`로 두면 로컬 백엔드 대신 실제 서버로 요청합니다. |
| `VITE_SERVER` | `localhost:8080` | `remote` 모드에서 요청할 서버 주소 |
| `VITE_API_PROTOCOL` | `https://` | `remote` 모드의 프로토콜 |
| `VITE_API_TIMEOUT` | `30000` | 요청 제한 시간(ms) |
| `VITE_ENABLE_DEBUG` | `false` | `true`면 요청 주소와 응답 상태를 콘솔에 남깁니다(본문은 남기지 않음). |

비밀값은 `.env.local`에 둡니다(git에 올라가지 않습니다).

## 구조

모든 것이 프로세스입니다. `@windeath44/core`의 커널이 앱을 프로세스로 띄우고, 앱끼리는 직접 import하지 않고 커널의 이벤트 버스로만 이야기합니다.

```
src/
├── apps/        데스크톱 앱. 폴더마다 index.tsx가 appManifest를 내보내면 부팅할 때 자동으로 등록됩니다.
│   ├── Memorial/        추모관 (PDUI 화면 정의 + 훅)
│   ├── Discover/        바탕화면 — 창 그리기, 화면 비율, 가상 데스크탑, 휴대폰 전환
│   ├── Taskbar/         작업표시줄·시작 메뉴·알림 토스트
│   ├── MobileHome/      휴대폰 첫 화면
│   ├── Seori/           바탕화면의 설이
│   ├── LocalMail/       로컬 모드의 인증 메일함
│   └── …                Authorization, Notification, Settings, MyComputer, Alert 등
├── boot/        부트 시퀀스
├── services/    API 클라이언트, 로컬 백엔드(mock/), 앱들이 함께 쓰는 훅
├── widgets/     XP 스타일 공용 UI (tokens.ts에 색·그림자)
└── styles/      전역 CSS
```

더 자세한 규칙은 [AGENTS.md](AGENTS.md)와 각 폴더의 AGENTS.md, core API는 [docs/](docs/README.md)에 있습니다.

## 검증

변경한 뒤에는 세 가지를 돌립니다.

```bash
pnpm typecheck
pnpm test
pnpm build
```

Node.js 25부터는 Node가 자체 `localStorage`를 전역에 두어 jsdom의 저장소를 가립니다. `src/test/setup.ts`가 테스트에서 jsdom의 저장소를 다시 연결하므로 따로 설정할 것은 없습니다.
