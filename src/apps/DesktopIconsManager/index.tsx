import { useEffect, useRef, useCallback, useState } from 'react';
import { useDragDropContext } from '@windeath44/core/drag-drop';
import {
  useDesktopIcons,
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
} from './useDesktopIcons';
import type { DesktopIcon } from './useDesktopIcons';

interface DesktopIconsManagerProps {
  pid: number;
  icons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
}

function usePointerPosRef() {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: PointerEvent) => { ref.current = { x: e.clientX, y: e.clientY }; };
    document.addEventListener('pointermove', handler);
    return () => document.removeEventListener('pointermove', handler);
  }, []);
  return ref;
}

const DRAG_THRESHOLD = 4; // px — 이 거리 이상 이동해야 드래그 시작

function DesktopIconItem({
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

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onSelect(icon.id);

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

    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      if (dragStarted) {
        // 드래그가 실제로 발생한 경우에만 drop 처리
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const p = pointerPosRef.current;
          if (p) {
            const designX = (p.x - rect.left) * NATIVE_W / rect.width;
            const designY = (p.y - rect.top)  * NATIVE_H / rect.height;
            const { col, row } = pixelToGrid(designX, designY);
            onDrop(icon.id, col, row);
          }
        }
        setIsDragging(false);
        endDrag();
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  }, [icon, onSelect, onDrop, startDrag, endDrag, containerRef, pointerPosRef]);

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
      onDoubleClick={() => onDoubleClick(icon)}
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

export function DesktopIconsManager({ pid, icons, onIconDoubleClick }: DesktopIconsManagerProps) {
  const { positions, selectedId, setSelectedId, containerRef, handleDrop } = useDesktopIcons(icons);
  const pointerPosRef = usePointerPosRef();

  const handleBackgroundClick = useCallback(() => setSelectedId(null), [setSelectedId]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      onPointerDown={handleBackgroundClick}
    >
      {icons.map(icon => (
        <DesktopIconItem
          key={icon.id}
          icon={icon}
          pos={positions[icon.id]}
          isSelected={selectedId === icon.id}
          containerRef={containerRef}
          pointerPosRef={pointerPosRef}
          onSelect={setSelectedId}
          onDoubleClick={onIconDoubleClick ?? (() => {})}
          onDrop={handleDrop}
        />
      ))}
    </div>
  );
}

export type { DesktopIcon };
