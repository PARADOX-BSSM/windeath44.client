import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { tokens } from './tokens'
import { Button } from './Button'
import { clampOffset, coverScale, type Point, type Size } from './cropMath'

interface ImageCropperProps {
  title: string
  src: string
  /** 저장할 이미지의 크기(px). 자르는 틀도 같은 비율이 된다. */
  output: Size
  onConfirm: (dataUrl: string) => void
  onCancel: () => void
}

const FRAME_HEIGHT = 260
const MAX_ZOOM = 3

/** 틀 안에서 사진을 끌고 확대해 자른다. 창 전체를 덮으므로 position이 지정된 요소 안에서 쓴다. */
export function ImageCropper({ title, src, output, onConfirm, onCancel }: ImageCropperProps) {
  const t = tokens
  const frame: Size = { width: Math.round(FRAME_HEIGHT * output.width / output.height), height: FRAME_HEIGHT }
  const imageRef = useRef<HTMLImageElement>(null)
  const [natural, setNatural] = useState<Size | null>(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 })

  useEffect(() => { setNatural(null); setFailed(false); setZoom(1) }, [src])

  const scale = natural ? coverScale(natural, frame) * zoom : 1

  const changeZoom = (nextZoom: number) => {
    if (!natural) return
    const next = coverScale(natural, frame) * nextZoom
    // 틀의 한가운데에 보이던 지점이 그대로 가운데에 있도록 옮긴다.
    const ratio = next / scale
    setZoom(nextZoom)
    setOffset((prev) => clampOffset({
      x: frame.width / 2 - (frame.width / 2 - prev.x) * ratio,
      y: frame.height / 2 - (frame.height / 2 - prev.y) * ratio,
    }, natural, next, frame))
  }

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!natural) return
    e.preventDefault()
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const start = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    const onMove = (move: PointerEvent) =>
      setOffset(clampOffset({ x: move.clientX - start.x, y: move.clientY - start.y }, natural, scale, frame))
    const onEnd = () => {
      target.removeEventListener('pointermove', onMove)
      target.removeEventListener('pointerup', onEnd)
      target.removeEventListener('pointercancel', onEnd)
    }
    target.addEventListener('pointermove', onMove)
    target.addEventListener('pointerup', onEnd)
    target.addEventListener('pointercancel', onEnd)
  }

  const confirm = () => {
    const canvas = document.createElement('canvas')
    canvas.width = output.width
    canvas.height = output.height
    const ctx = canvas.getContext('2d')
    if (!ctx || !imageRef.current) return
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, output.width, output.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      imageRef.current,
      -offset.x / scale, -offset.y / scale, frame.width / scale, frame.height / scale,
      0, 0, output.width, output.height,
    )
    onConfirm(canvas.toDataURL('image/jpeg', 0.88))
  }

  return (
    <div
      role="dialog" aria-label={title}
      onKeyDown={(e) => { if (e.key === 'Escape') onCancel() }}
      style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'grid', placeItems: 'center', overflowY: 'auto', background: 'rgba(0,0,0,0.5)' }}
    >
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 18,
        background: t.color.lightPrimary, border: `2px solid ${t.color.titleBar}`, fontFamily: t.font.family, color: t.color.black,
      }}>
        <div style={{ fontSize: 16 }}>{title}</div>
        <div
          onPointerDown={startDrag}
          style={{ ...frame, position: 'relative', overflow: 'hidden', background: '#fff', cursor: 'move', touchAction: 'none', outline: '2px solid #2e2e2e' }}
        >
          <img
            ref={imageRef} src={src} alt="" draggable={false}
            onLoad={(e) => {
              const size = { width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight }
              const base = coverScale(size, frame)
              setNatural(size)
              setOffset({ x: (frame.width - size.width * base) / 2, y: (frame.height - size.height * base) / 2 })
            }}
            onError={() => setFailed(true)}
            style={{
              position: 'absolute', left: offset.x, top: offset.y, maxWidth: 'none', visibility: natural ? 'visible' : 'hidden',
              width: natural ? natural.width * scale : undefined, height: natural ? natural.height * scale : undefined,
            }}
          />
        </div>
        {failed ? <div role="alert" style={{ fontSize: 13 }}>이미지를 열 수 없습니다. 다른 파일을 선택해주세요.</div> : (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            확대
            <input type="range" min={1} max={MAX_ZOOM} step={0.05} value={zoom} onChange={(e) => changeZoom(Number(e.target.value))} style={{ accentColor: t.color.titleBar }} />
          </label>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <Button label="취소" onClick={onCancel} />
          <Button label="확인" onClick={confirm} disabled={!natural} />
        </div>
      </div>
    </div>
  )
}
