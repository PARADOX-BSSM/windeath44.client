# drag-drop

Pointer Events 기반 드래그 앤 드롭. 파일·아이콘·텍스트 등 타입화된 페이로드, DragOverlay 미리보기 지원.

## Import

```typescript
import { DragDropProvider, useDraggable, useDroppable } from '@windeath44/core/drag-drop';
```

## 기본 사용법

```tsx
<DragDropProvider>
  <FileIcon />
  <FolderZone />
</DragDropProvider>
```

## useDraggable

```typescript
const { draggableProps, isDragging } = useDraggable({
  payload: { type: 'file', data: { name: 'report.pdf' } },
  disabled?,
  onDragStart?,
  onDragEnd?,
});
```

`draggableProps`를 드래그 대상 요소에 spread. `touch-action: none` 포함.

## useDroppable

```typescript
const { droppableProps, isOver } = useDroppable(ref, {
  accept?,   // DragPayloadType[]
  onDrop,
  onDragOver?,
  onDragLeave?,
});
```

## DragPayloadType

```typescript
type DragPayloadType = 'file' | 'icon' | 'window' | 'text' | 'custom';
```

## DragOverlay

드래그 중인 payload에 `preview` ReactNode가 있으면 커서를 따라다니는 오버레이로 자동 렌더.

```typescript
useDraggable({
  payload: {
    type: 'file',
    data: file,
    preview: <div>{file.name}</div>,
  },
});
```
