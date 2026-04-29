# Frontend 개발 계획

## 개요

이 프로젝트는 `@windeath44/core`를 기반으로 웹 기반 OS 데스크톱 환경을 구현한다. core는 커널, 윈도우 관리, 라우터, VFS, 테마, PDUi 등의 인프라를 제공하며, frontend에서는 이를 조합하여 실제 데스크톱 UI와 앱을 구성한다.

## 아키텍처

```
main.tsx (Provider 트리)
  └─ KernelProvider
      └─ ThemeProvider
          └─ AppRegistryProvider
              └─ WindowManagerProvider
                  └─ NotificationProvider
                      └─ ContextMenuProvider
                          └─ App
                              ├─ Desktop (shell)
                              │   └─ WindowRenderer
                              └─ Taskbar
```

## 현재 상태

- [x] Provider 트리 구성 (main.tsx)
- [x] 기본 App 셸 (Desktop + WindowRenderer)
- [x] 기본 Taskbar (윈도우 목록 + 시계)
- [ ] 전역 컴포넌트 (공통 위젯)
- [ ] 커스텀 PDUi 위젯
- [ ] 앱 구현 (파일 매니저, 터미널 등)
- [ ] 데스크톱 아이콘 그리드
- [ ] 시스템 트레이 / 알림 센터
- [ ] 런처 / 시작 메뉴

## 1단계: 전역 컴포넌트 / 커스텀 PDUi 위젯

core의 PDUi 시스템(`defaultRegistry`)에 프로젝트 전용 위젯을 등록하여 JSON DSL에서도 사용 가능하게 만든다.

### 등록할 커스텀 위젯

| 위젯 | 설명 | PDUi 타입명 |
|------|------|-------------|
| IconButton | 아이콘 + 선택적 라벨 버튼 | `IconButton` |
| Tooltip | 호버 시 툴팁 표시 래퍼 | `Tooltip` |
| ProgressBar | 진행률 표시 바 | `ProgressBar` |
| Tabs | 탭 네비게이션 | `Tabs` |
| Modal | 모달 다이얼로그 | `Modal` |
| Avatar | 사용자 아바타 이미지 | `Avatar` |
| Badge | 알림/상태 뱃지 | `Badge` |
| Divider | 구분선 | `Divider` |
| Switch | 토글 스위치 | `Switch` |
| Slider | 범위 슬라이더 | `Slider` |

### 디렉토리 구조 (계획)

```
src/
├── widgets/              # 커스텀 PDUi 위젯
│   ├── index.ts          # 전체 위젯 등록 함수
│   ├── IconButton.tsx
│   ├── Tooltip.tsx
│   ├── ProgressBar.tsx
│   ├── Tabs.tsx
│   ├── Modal.tsx
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── Divider.tsx
│   ├── Switch.tsx
│   └── Slider.tsx
├── components/           # 일반 React 전역 컴포넌트
│   ├── DesktopIcon.tsx   # 바탕화면 아이콘
│   ├── StartMenu.tsx     # 시작 메뉴
│   ├── SystemTray.tsx    # 시스템 트레이
│   └── NotificationToast.tsx  # 알림 토스트 UI
├── apps/                 # 앱 구현
│   └── ...
├── styles/               # 전역 스타일
│   └── global.css
├── App.tsx
├── Taskbar.tsx
├── main.tsx
├── entry-client.tsx
└── entry-server.tsx
```

### 위젯 등록 방식

```typescript
// src/widgets/index.ts
import { defaultRegistry } from '@windeath44/core/pdui';
import { IconButton } from './IconButton';
// ...

export function registerCustomWidgets() {
  defaultRegistry.register('IconButton', IconButton);
  // ...
}
```

```typescript
// main.tsx에서 호출
import { registerCustomWidgets } from './widgets';
registerCustomWidgets();
```

## 2단계: 데스크톱 구성요소

- 바탕화면 아이콘 그리드 (drag-drop 활용)
- 시작 메뉴 / 런처
- 시스템 트레이 (알림, 네트워크, 볼륨 등)
- 알림 센터 UI

## 3단계: 앱 개발

- 파일 매니저 (VFS + context-menu 활용)
- 터미널 에뮬레이터
- 텍스트 에디터
- 설정 앱 (테마 전환, 스케일 조정)
