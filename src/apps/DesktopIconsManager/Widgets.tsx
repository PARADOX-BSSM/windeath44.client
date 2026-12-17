import { useEffect, useRef, useCallback, useState } from 'react';
import type React from 'react';
import { useDragDropContext } from '@windeath44/core/drag-drop';
import {
  gridToPercent,
  pixelToGrid,
  NATIVE_W,
  NATIVE_H,
  CELL_W_CSS,
  CELL_H_CSS,
  ICON_CSS,
  FONT_CSS,
  PAD_TOP_CSS,
  GAP_CSS,
} from './Script';
import type { DesktopIcon } from './Script';

const DRAG_THRESHOLD = 4; // px — 이 거리 이상 이동해야 드래그 시작

export function usePointerPosRef() {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: PointerEvent) => { ref.current = { x: e.clientX, y: e.clientY }; };
    document.addEventListener('pointermove', handler);
    return () => document.removeEventListener('pointermove', handler);
  }, []);
  return ref;
}

export function DesktopIconItem({
  icon,
  pos,
  isSelected,
  containerRef,
  pointerPosRef,
  onSelect,
  onDoubleClick,
  onDrop,
}: {
  icon: DesktopIcon;
  pos: { col: number; row: number } | undefined;
  isSelected: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  pointerPosRef: React.RefObject<{ x: number; y: number }>;
  onSelect: (id: string) => void;
  onDoubleClick: (icon: DesktopIcon) => void;
  onDrop: (id: string, col: number, row: number) => void;
}) {
  const { startDrag, endDrag } = useDragDropContext();
  const [isDragging, setIsDragging] = useState(false);
  const isTouchRef = useRef(false);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onSelect(icon.id);
    isTouchRef.current = e.pointerType === 'touch';

    const el = e.currentTarget;
    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    let dragStarted = false;

    const onMove = (moveE: PointerEvent) => {
      if (dragStarted) return;
      const dist = Math.hypot(moveE.clientX - startX, moveE.clientY - startY);
      if (dist > DRAG_THRESHOLD) {
        dragStarted = true;
        el.setPointerCapture(pointerId);
        setIsDragging(true);
        startDrag(
          {
            type: 'icon',
            data: { id: icon.id },
            preview: (
              <img
                src={icon.icon}
                alt={icon.name}
                style={{ width: 48, height: 48, opacity: 0.85, pointerEvents: 'none', marginLeft: -24, marginTop: -24 }}
                draggable={false}
              />
            ),
          },
          moveE.clientX,
          moveE.clientY,
        );
      }
    };

    const onUp = (upE: PointerEvent) => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      if (dragStarted) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const designX = (upE.clientX - rect.left) * NATIVE_W / rect.width;
          const designY = (upE.clientY - rect.top)  * NATIVE_H / rect.height;
          const { col, row } = pixelToGrid(designX, designY);
          onDrop(icon.id, col, row);
        }
        setIsDragging(false);
        endDrag();
      } else if (isTouchRef.current) {
        onDoubleClick(icon); // 터치 화면에서는 한 번 눌러 연다.
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  }, [icon, onSelect, onDoubleClick, onDrop, startDrag, endDrag, containerRef, pointerPosRef]);

  if (!pos) return null;

  const { left, top } = gridToPercent(pos.col, pos.row);

  return (
    <div
      style={{
        touchAction:    'none',
        position:       'absolute',
        left,
        top,
        width:          CELL_W_CSS,
        height:         CELL_H_CSS,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'flex-start',
        paddingTop:     PAD_TOP_CSS,
        gap:            GAP_CSS,
        userSelect:     'none',
        WebkitUserSelect: 'none',
        background:     isSelected ? 'rgba(231, 116, 221, 0.3)' : 'transparent',
        borderRadius:   4,
        opacity:        isDragging ? 0.3 : 1,
        cursor:         isDragging ? 'grabbing' : 'default',
      }}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={handlePointerDown}
      role="button"
      tabIndex={0}
      aria-label={icon.name}
      onFocus={() => onSelect(icon.id)}
      onKeyDown={(e) => { if (e.key === 'Enter') onDoubleClick(icon); }}
      onDoubleClick={() => { if (!isTouchRef.current) onDoubleClick(icon); }}
    >
      <img
        src={icon.icon}
        alt={icon.name}
        style={{
          width:         ICON_CSS,
          height:        ICON_CSS,
          objectFit:     'contain',
          pointerEvents: 'none',
          userSelect:    'none',
        }}
        draggable={false}
      />
      <span
        style={{
          fontFamily:  "'Galmuri11', sans-serif",
          fontSize:    FONT_CSS,
          color:       '#2e2e2e',
          textAlign:   'center',
          wordBreak:   'break-word',
          maxWidth:    '100%',
          lineHeight:  1.3,
          textShadow:  '0 1px 2px rgba(255,255,255,0.8)',
          pointerEvents: 'none',
          userSelect:  'none',
        }}
      >
        {icon.name}
      </span>
    </div>
  );
}
