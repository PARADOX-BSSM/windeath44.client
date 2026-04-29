# 커스텀 PDUi 위젯

이 프로젝트에서 `@windeath44/core/pdui`의 `defaultRegistry`에 등록할 커스텀 위젯 명세.

## 등록 방식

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
// main.tsx
import { registerCustomWidgets } from './widgets';
registerCustomWidgets();
```

## 위젯 명세

### IconButton

아이콘 + 선택적 라벨이 있는 버튼.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `icon` | `string` | O | 아이콘 이름 또는 이모지 |
| `label` | `string` | X | 버튼 텍스트 |
| `variant` | `'default' \| 'ghost' \| 'outline'` | X | 스타일 변형 |
| `size` | `'sm' \| 'md' \| 'lg'` | X | 크기 |
| `disabled` | `boolean` | X | 비활성화 |
| `onClick` | `() => void` | X | 클릭 핸들러 |

### Tooltip

호버 시 툴팁 표시 래퍼.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `text` | `string` | O | 툴팁 텍스트 |
| `position` | `'top' \| 'bottom' \| 'left' \| 'right'` | X | 위치 (기본: top) |
| `delay` | `number` | X | 표시 지연 ms (기본: 300) |

### ProgressBar

진행률 표시 바.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `value` | `number` | O | 0~100 진행률 |
| `label` | `string` | X | 라벨 텍스트 |
| `variant` | `'default' \| 'success' \| 'warning' \| 'danger'` | X | 색상 변형 |
| `animated` | `boolean` | X | 애니메이션 여부 |

### Tabs

탭 네비게이션.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `tabs` | `{ id: string; label: string }[]` | O | 탭 목록 |
| `activeTab` | `string` | O | 활성 탭 id |
| `onChange` | `(id: string) => void` | X | 탭 변경 핸들러 |

### Modal

모달 다이얼로그 오버레이.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `open` | `boolean` | O | 열림 상태 |
| `title` | `string` | X | 모달 제목 |
| `onClose` | `() => void` | X | 닫기 핸들러 |

### Avatar

사용자 아바타.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `src` | `string` | X | 이미지 URL |
| `name` | `string` | X | 이름 (이니셜 표시) |
| `size` | `'sm' \| 'md' \| 'lg'` | X | 크기 |

### Badge

알림/상태 뱃지.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `count` | `number` | O | 카운트 |
| `variant` | `'default' \| 'success' \| 'warning' \| 'danger'` | X | 색상 |
| `max` | `number` | X | 최대 표시 수 (기본: 99) |

### Divider

구분선.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `orientation` | `'horizontal' \| 'vertical'` | X | 방향 (기본: horizontal) |
| `variant` | `'solid' \| 'dashed'` | X | 선 스타일 |

### Switch

토글 스위치.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `checked` | `boolean` | O | 상태 |
| `label` | `string` | X | 라벨 |
| `disabled` | `boolean` | X | 비활성화 |
| `onChange` | `(v: boolean) => void` | X | 변경 핸들러 |

### Slider

범위 슬라이더.

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `value` | `number` | O | 현재 값 |
| `min` | `number` | X | 최소 (기본: 0) |
| `max` | `number` | X | 최대 (기본: 100) |
| `step` | `number` | X | 스텝 (기본: 1) |
| `label` | `string` | X | 라벨 |
| `onChange` | `(v: number) => void` | X | 변경 핸들러 |
