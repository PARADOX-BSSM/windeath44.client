# window

드래그·리사이즈·최소화·최대화 가능한 윈도우 관리 시스템.

## Import

```typescript
import {
  WindowManagerProvider,
  useWindowManager,
  Window,
} from '@windeath44/core/window';
```

## 기본 사용법

```tsx
<WindowManagerProvider>
  <Desktop />
</WindowManagerProvider>

function Desktop() {
  const { windows, open } = useWindowManager();

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      {windows.map(w => <Window key={w.id} window={w} />)}
      <button onClick={() =>
        open({ pid: 1, title: 'My App', children: <div>Content</div> })
      }>
        Open Window
      </button>
    </div>
  );
}
```

## useWindowManager API

```typescript
const {
  windows,           // WindowState[]
  open(options),     // 윈도우 열기, id 반환
  close(id),         // 닫기
  minimize(id),      // 최소화
  maximize(id),      // 최대화
  restore(id),       // 복원
  focus(id),         // 최상단으로
  move(id, { x, y }),
  resize(id, { width, height }),
} = useWindowManager();
```

## WindowState

```typescript
interface WindowState {
  id: string;
  pid: number;
  title: string;
  icon?: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  minSize: { width: number; height: number };
  zIndex: number;
  status: 'normal' | 'minimized' | 'maximized';
  resizable: boolean;
  closable: boolean;
}
```

## Window 컴포넌트

- 타이틀바 드래그로 이동 (Pointer Events, pointer capture)
- 8방향 리사이즈 핸들 (minSize 제한)
- 최소화: `display: none`
- 최대화: `position: fixed; inset: 0`
