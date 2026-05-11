import { useState, useEffect, useCallback, useRef } from 'react';

export const GRID_CELL_W  = 96;
export const GRID_CELL_H  = 112;
export const GRID_ORIGIN  = { x: 24, y: 24 };
export const NATIVE_W     = 1280;
export const NATIVE_H     = 960;

export const CELL_W_CSS  = `calc(${GRID_CELL_W} * var(--vw))`;
export const CELL_H_CSS  = `calc(${GRID_CELL_H} * var(--vh))`;
export const ICON_CSS    = `calc(64 * var(--vw))`;
export const FONT_CSS    = `calc(16 * var(--vh))`;
export const PAD_TOP_CSS = `calc(8 * var(--vh))`;
export const GAP_CSS     = `calc(4 * var(--vh))`;

export interface DesktopIcon {
  id: string;
  name: string;
  icon: string;
  appId: string;
}

export interface GridPos {
  col: number;
  row: number;
}

// 그리드 → 퍼센트 CSS 값 (항상 디자인 공간 기준 — 실제 container 크기와 일치)
export function gridToPercent(col: number, row: number) {
  return {
    left: `${((col * GRID_CELL_W + GRID_ORIGIN.x) / NATIVE_W) * 100}%`,
    top:  `${((row * GRID_CELL_H + GRID_ORIGIN.y) / NATIVE_H) * 100}%`,
  };
}

// 디자인 공간 픽셀 → 가장 가까운 그리드 셀
export function pixelToGrid(px: number, py: number): GridPos {
  const col = Math.max(0, Math.floor((px - GRID_ORIGIN.x) / GRID_CELL_W));
  const row = Math.max(0, Math.floor((py - GRID_ORIGIN.y) / GRID_CELL_H));
  return { col, row };
}

// 디자인 해상도 기준 그리드 최대치 (고정)
export const DESIGN_MAX_COLS = Math.max(1, Math.floor((NATIVE_W - GRID_ORIGIN.x) / GRID_CELL_W)); // 11
export const DESIGN_MAX_ROWS = Math.max(1, Math.floor((NATIVE_H - GRID_ORIGIN.y) / GRID_CELL_H)); // 6

function buildPositions(
  icons: DesktopIcon[],
  saved: Record<string, GridPos>,
  maxCols: number,
  maxRows: number,
): Record<string, GridPos> {
  const result: Record<string, GridPos> = {};
  const used = new Set<string>();

  for (const icon of icons) {
    const pos = saved[icon.id];
    if (pos && pos.col < maxCols && pos.row < maxRows) {
      result[icon.id] = pos;
      used.add(`${pos.col},${pos.row}`);
    }
  }

  let idx = 0;
  for (const icon of icons) {
    if (result[icon.id]) continue;
    while (idx < maxCols * maxRows) {
      const col = Math.floor(idx / maxRows);
      const row = idx % maxRows;
      idx++;
      if (col >= maxCols) break;
      const key = `${col},${row}`;
      if (!used.has(key)) {
        result[icon.id] = { col, row };
        used.add(key);
        break;
      }
    }
  }

  return result;
}

const STORAGE_KEY = 'desktop-icon-positions';

export function useDesktopIcons(icons: DesktopIcon[]) {
  const [positions, setPositions] = useState<Record<string, GridPos>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const positionsRef = useRef(positions);
  positionsRef.current = positions;

  const iconIdsRef = useRef('');
  useEffect(() => {
    const next = icons.map(i => i.id).join(',');
    if (next === iconIdsRef.current) return;
    iconIdsRef.current = next;
    setPositions(prev => buildPositions(icons, prev, DESIGN_MAX_COLS, DESIGN_MAX_ROWS));
  }, [icons]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  }, [positions]);

  const handleDrop = useCallback((id: string, col: number, row: number) => {
    const clampedCol = Math.max(0, Math.min(col, DESIGN_MAX_COLS - 1));
    const clampedRow = Math.max(0, Math.min(row, DESIGN_MAX_ROWS - 1));

    const collision = Object.entries(positionsRef.current).some(
      ([otherId, pos]) => otherId !== id && pos.col === clampedCol && pos.row === clampedRow,
    );
    if (collision) return;

    setPositions(prev => ({ ...prev, [id]: { col: clampedCol, row: clampedRow } }));
  }, []);

  return { positions, selectedId, setSelectedId, containerRef, handleDrop };
}
