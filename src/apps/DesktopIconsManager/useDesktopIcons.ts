import { useState, useEffect, useCallback, useRef } from 'react';

interface Position {
  x: number;
  y: number;
}

interface DesktopIcon {
  id: string;
  name: string;
  icon: string;
  appId: string;
}

interface GridConfig {
  cellWidth: number;
  cellHeight: number;
  gap: number;
}

// 원본 프론트엔드와 동일한 그리드 설정
const GRID_CONFIG: GridConfig = {
  cellWidth: 80,   // 5rem
  cellHeight: 96,  // 6rem
  gap: 16,         // 1rem
};

const CELL_W = GRID_CONFIG.cellWidth + GRID_CONFIG.gap; // 96px
const CELL_H = GRID_CONFIG.cellHeight + GRID_CONFIG.gap; // 112px

export function useDesktopIcons(icons: DesktopIcon[]) {
  const [positions, setPositions] = useState<Record<string, Position>>(() => {
    // localStorage에서 저장된 위치 불러오기
    const saved = localStorage.getItem('desktop-icon-positions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  const [gridSize, setGridSize] = useState({ cols: 0, rows: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 그리드 크기 계산
  const calculateGridSize = useCallback((width: number, height: number) => {
    const cols = Math.max(0, Math.floor(width / CELL_W));
    const rows = Math.max(0, Math.floor(height / CELL_H));
    return { cols, rows };
  }, []);

  // 초기 위치 계산 (열 우선)
  const calculateInitialPositions = useCallback((iconList: DesktopIcon[], cols: number, rows: number) => {
    const newPositions: Record<string, Position> = {};
    const used = new Set<string>();

    // 저장된 위치가 유효하면 유지
    Object.entries(positions).forEach(([id, pos]) => {
      if (pos.x < cols && pos.y < rows) {
        newPositions[id] = pos;
        used.add(`${pos.x},${pos.y}`);
      }
    });

    // 나머지 아이콘 배치
    let index = 0;
    iconList.forEach(icon => {
      if (newPositions[icon.id]) return;

      for (let i = index; i < cols * rows; i++) {
        const x = Math.floor(i / rows);
        const y = i % rows;
        if (x >= cols) break;
        
        const key = `${x},${y}`;
        if (!used.has(key)) {
          newPositions[icon.id] = { x, y };
          used.add(key);
          index = i + 1;
          break;
        }
      }
    });

    return newPositions;
  }, [positions]);

  // 컨테이너 크기 변경 시 그리드 재계산
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateGrid = () => {
      const rect = container.getBoundingClientRect();
      const { cols, rows } = calculateGridSize(rect.width, rect.height);
      setGridSize({ cols, rows });
      
      const newPositions = calculateInitialPositions(icons, cols, rows);
      setPositions(newPositions);
    };

    updateGrid();
    window.addEventListener('resize', updateGrid);
    return () => window.removeEventListener('resize', updateGrid);
  }, [icons, calculateGridSize, calculateInitialPositions]);

  // 위치 저장
  useEffect(() => {
    localStorage.setItem('desktop-icon-positions', JSON.stringify(positions));
  }, [positions]);

  const handleDragEnd = useCallback((id: string, gridX: number, gridY: number) => {
    if (gridX < 0 || gridY < 0 || gridX >= gridSize.cols || gridY >= gridSize.rows) return;
    
    // 충돌 검사
    const isCollision = Object.entries(positions).some(
      ([otherId, pos]) => otherId !== id && pos.x === gridX && pos.y === gridY
    );
    if (isCollision) return;

    setPositions(prev => ({ ...prev, [id]: { x: gridX, y: gridY } }));
  }, [positions, gridSize]);

  const pixelToGrid = useCallback((pixelX: number, pixelY: number) => {
    return {
      x: Math.round(pixelX / CELL_W),
      y: Math.round(pixelY / CELL_H),
    };
  }, []);

  const gridToPixel = useCallback((gridX: number, gridY: number) => {
    return {
      x: gridX * CELL_W,
      y: gridY * CELL_H,
    };
  }, []);

  return {
    positions,
    selectedId,
    setSelectedId,
    containerRef,
    handleDragEnd,
    pixelToGrid,
    gridToPixel,
    CELL_W,
    CELL_H,
  };
}

export type { DesktopIcon, Position };
export { GRID_CONFIG, CELL_W, CELL_H };
