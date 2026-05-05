import { useState, useCallback, useRef } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';

interface DesktopIcon {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  appId: string;
}

interface DesktopIconsManagerProps {
  pid: number;
  icons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
  gridSize?: number;
}

const DEFAULT_GRID_SIZE = 80; // HiDPI 고려한 기본 그리드 크기
const ICON_SIZE = 48; // HiDPI 아이콘 크기

export function DesktopIconsManager({ 
  pid, 
  icons: initialIcons, 
  onIconDoubleClick,
  gridSize = DEFAULT_GRID_SIZE 
}: DesktopIconsManagerProps) {
  const [icons, setIcons] = useState<DesktopIcon[]>(initialIcons);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const kernel = useKernel();
  const { open: openWindow } = useWindowManager();

  // HiDPI 감지
  const dpr = window.devicePixelRatio || 1;
  const scaledGridSize = gridSize * dpr;
  const scaledIconSize = ICON_SIZE * dpr;

  const snapToGrid = useCallback((value: number) => {
    return Math.round(value / scaledGridSize) * scaledGridSize;
  }, [scaledGridSize]);

  const handleMouseDown = useCallback((e: React.MouseEvent, icon: DesktopIcon) => {
    e.preventDefault();
    setSelectedId(icon.id);
    setDragging({
      id: icon.id,
      offsetX: e.clientX - icon.x,
      offsetY: e.clientY - icon.y
    });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    
    const newX = snapToGrid(e.clientX - dragging.offsetX);
    const newY = snapToGrid(e.clientY - dragging.offsetY);
    
    setIcons(prev => prev.map(icon => 
      icon.id === dragging.id 
        ? { ...icon, x: newX, y: newY }
        : icon
    ));
  }, [dragging, snapToGrid]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const handleDoubleClick = useCallback((icon: DesktopIcon) => {
    if (onIconDoubleClick) {
      onIconDoubleClick(icon);
    }
  }, [onIconDoubleClick]);

  const handleBackgroundClick = useCallback(() => {
    setSelectedId(null);
  }, []);

  return (
    <div 
      ref={containerRef}
      style={{ 
        position: 'absolute', 
        inset: 0,
        zIndex: 1,
        cursor: dragging ? 'grabbing' : 'default'
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleBackgroundClick}
    >
      {icons.map(icon => (
        <div
          key={icon.id}
          style={{
            position: 'absolute',
            left: icon.x,
            top: icon.y,
            width: scaledGridSize,
            height: scaledGridSize + 20, // 라벨 공간
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            padding: '4px',
            cursor: 'pointer',
            userSelect: 'none',
            background: selectedId === icon.id ? 'rgba(231, 116, 221, 0.3)' : 'transparent',
            border: selectedId === icon.id ? '1px dotted #e774dd' : '1px solid transparent',
          }}
          onMouseDown={(e) => handleMouseDown(e, icon)}
          onDoubleClick={() => handleDoubleClick(icon)}
          onClick={(e) => e.stopPropagation()}
        >
          <img 
            src={icon.icon} 
            alt={icon.name}
            style={{
              width: scaledIconSize,
              height: scaledIconSize,
              objectFit: 'contain',
              pointerEvents: 'none',
            }}
            draggable={false}
          />
          <span style={{
            fontFamily: "'Galmuri11', sans-serif",
            fontSize: '12px',
            color: '#2e2e2e',
            textAlign: 'center',
            marginTop: '4px',
            wordBreak: 'break-word',
            maxWidth: '100%',
            lineHeight: 1.2,
          }}>
            {icon.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export type { DesktopIcon };
export { DEFAULT_GRID_SIZE, ICON_SIZE };
