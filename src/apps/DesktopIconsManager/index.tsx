import { useCallback } from 'react';
import { useKernel } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { useDesktopIcons, type DesktopIcon } from './useDesktopIcons';

interface DesktopIconsManagerProps {
  pid: number;
  icons: DesktopIcon[];
  onIconDoubleClick?: (icon: DesktopIcon) => void;
}

export function DesktopIconsManager({ 
  pid, 
  icons, 
  onIconDoubleClick,
}: DesktopIconsManagerProps) {
  const {
    positions,
    selectedId,
    setSelectedId,
    containerRef,
    handleDragEnd,
    gridToPixel,
    CELL_W,
    CELL_H,
  } = useDesktopIcons(icons);

  const kernel = useKernel();
  const { open: openWindow } = useWindowManager();

  const handleMouseDown = useCallback((e: React.MouseEvent, icon: DesktopIcon) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(icon.id);
  }, [setSelectedId]);

  const handleDoubleClick = useCallback((icon: DesktopIcon) => {
    if (onIconDoubleClick) {
      onIconDoubleClick(icon);
    }
  }, [onIconDoubleClick]);

  const handleBackgroundClick = useCallback(() => {
    setSelectedId(null);
  }, [setSelectedId]);

  return (
    <div 
      ref={containerRef}
      style={{ 
        position: 'absolute', 
        inset: 0,
        zIndex: 1,
      }}
      onClick={handleBackgroundClick}
    >
      {icons.map(icon => {
        const pos = positions[icon.id];
        if (!pos) return null;
        
        const pixelPos = gridToPixel(pos.x, pos.y);
        const isSelected = selectedId === icon.id;
        
        return (
          <div
            key={icon.id}
            draggable
            onDragEnd={(e) => {
              const rect = containerRef.current?.getBoundingClientRect();
              if (!rect) return;
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              handleDragEnd(icon.id, Math.round(x / CELL_W), Math.round(y / CELL_H));
            }}
            style={{
              position: 'absolute',
              left: pixelPos.x,
              top: pixelPos.y,
              width: CELL_W,
              height: CELL_H,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '8px 4px',
              cursor: 'pointer',
              userSelect: 'none',
              background: isSelected ? 'rgba(231, 116, 221, 0.3)' : 'transparent',
            }}
            onMouseDown={(e) => handleMouseDown(e, icon)}
            onDoubleClick={() => handleDoubleClick(icon)}
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={icon.icon} 
              alt={icon.name}
              style={{
                width: '48px',
                height: '48px',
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
              textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)',
            }}>
              {icon.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export type { DesktopIcon };
