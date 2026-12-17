import type { WindowPosition, WindowSize } from '@windeath44/core/window';

const TASKBAR_HEIGHT = 42;
const MARGIN = 8;

export interface Placement {
  initialPosition: WindowPosition;
  initialSize: WindowSize;
}

/** 창을 놓을 수 있는 영역 (작업표시줄 제외) */
export function getWorkArea(): WindowSize {
  const display = document.querySelector('[data-windeath44-display]');
  const width = display?.clientWidth ?? window.innerWidth;
  const height = display?.clientHeight ?? window.innerHeight;
  return { width, height: Math.max(0, height - TASKBAR_HEIGHT) };
}

const clamp = (value: number, max: number) => Math.round(Math.max(MARGIN, Math.min(value, max)));

/** 창이 화면보다 크면 줄이고, 밖으로 나가면 안으로 옮긴다. */
export function fitWindow(size: WindowSize, position: WindowPosition, area = getWorkArea()): Placement {
  const width = Math.min(size.width, area.width - MARGIN * 2);
  const height = Math.min(size.height, area.height - MARGIN * 2);
  return {
    initialSize: { width, height },
    initialPosition: {
      x: clamp(position.x, area.width - width - MARGIN),
      y: clamp(position.y, area.height - height - MARGIN),
    },
  };
}

export function centerWindow(size: WindowSize): Placement {
  const area = getWorkArea();
  return fitWindow(size, { x: (area.width - size.width) / 2, y: (area.height - size.height) / 2 }, area);
}
