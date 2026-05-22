import { useCallback } from 'react';
import { useDesktopIcons } from './Script';
import type { DesktopIcon } from './Script';
import { DesktopIconItem, usePointerPosRef } from './Widgets';

export function DesktopIconsManager({ pid: _pid, icons, onIconDoubleClick }: { pid: number; icons: DesktopIcon[]; onIconDoubleClick?: (icon: DesktopIcon) => void }) {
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
