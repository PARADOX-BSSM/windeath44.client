export interface Size { width: number; height: number }
export interface Point { x: number; y: number }

/** 사진이 틀을 빈틈없이 덮는 최소 배율 */
export const coverScale = (image: Size, frame: Size): number =>
  Math.max(frame.width / image.width, frame.height / image.height)

const clamp = (value: number, min: number) => Math.min(0, Math.max(min, value))

/** 틀 안에 사진이 없는 곳이 생기지 않도록 위치를 제한한다. */
export const clampOffset = (offset: Point, image: Size, scale: number, frame: Size): Point => ({
  x: clamp(offset.x, frame.width - image.width * scale),
  y: clamp(offset.y, frame.height - image.height * scale),
})
