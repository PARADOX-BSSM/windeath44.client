# shell

윈도우들이 렌더되는 데스크톱 표면(surface). 태스크바·독·트레이는 소비자가 직접 구성한다.

## Import

```typescript
import { Desktop, WindowLayer, ScaleProvider, useScale, shellFeature } from '@windeath44/core/shell';
```

## 기본 사용법

```tsx
<KernelProvider features={[shellFeature]}>
  <ScaleProvider>
    <Desktop wallpaper="#1e1e2e">
      <MyTaskbar />
    </Desktop>
  </ScaleProvider>
</KernelProvider>
```

## Desktop

전체 화면 렌더 표면. `position: fixed; inset: 0`. 내부에 `<WindowLayer>`를 포함.

```tsx
<Desktop
  wallpaper="#1e1e2e"           // CSS background 값
  style={{ cursor: 'default' }}
>
  <MyTaskbar />
</Desktop>
```

## WindowLayer

윈도우 z-스택 컨테이너. `position: absolute; inset: 0`. `Desktop` 내부에서 자동 렌더됨.

## ScaleProvider / useScale()

HiDPI 스케일링. `devicePixelRatio` 기반 기본값.

```typescript
const { scale, setScale, resetScale } = useScale();
setScale(2);
resetScale();
```

## shellFeature

커널 부트스트랩 시 shell 시스템 프로세스를 spawn한다.

## 소비자가 직접 구현할 것

- 태스크바 / 독
- 시스템 트레이 / 시계
- 바탕화면 아이콘 그리드
- 런처
