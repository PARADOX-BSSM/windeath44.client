import type { CSSProperties } from 'react'
import { useState, useRef, useCallback } from 'react'
import { tokens } from './tokens'
import { ChevronDown } from './icons'

interface ScrollBarProps {
  height: number
  style?: CSSProperties
}

export function ScrollBar({ height, style }: ScrollBarProps) {
  const t = tokens
  const trackHeight = height
  const thumbMinSize = 30
  const [thumbTop, setThumbTop] = useState(27)
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ y: 0, thumbTop: 0 })

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragging(true)
      dragStart.current = { y: e.clientY, thumbTop }
      const handleMove = (ev: MouseEvent) => {
        const delta = ev.clientY - dragStart.current.y
        const maxTop = trackHeight - thumbMinSize - 27
        setThumbTop(Math.max(0, Math.min(maxTop, dragStart.current.thumbTop + delta)))
      }
      const handleUp = () => {
        setDragging(false)
        window.removeEventListener('pointermove', handleMove)
        window.removeEventListener('pointerup', handleUp)
      }
      window.addEventListener('pointermove', handleMove)
      window.addEventListener('pointerup', handleUp)
    },
    [thumbTop, trackHeight],
  )

  const btnStyle: CSSProperties = {
    width: 24,
    height: 27,
    position: 'absolute',
    left: 0,
    background: t.color.lightPrimary,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow:
      'inset -1.5px -1.5px 0 0 var(--black, #2e2e2e), inset 1.5px 1.5px 0 0 var(--lightprimary, #ffd3fb), inset -3px -3px 0 0 var(--darkprimary, #dcafdd), inset 3px 3px 0 0 white',
  }

  return (
    <div
      data-pdui-widget="ScrollBar"
      style={{
        width: 24,
        height: trackHeight,
        background: t.color.secondary,
        position: 'relative',
        flexShrink: 0,
        ...style,
      }}
    >
      <div style={{ ...btnStyle, top: -0.2 }}>
        <ChevronDown size={18} color={t.color.black} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 26.8,
          width: 24,
          height: trackHeight - 54,
          pointerEvents: 'none',
          background: t.color.lightPrimary,
          boxShadow:
            'inset -1.5px -1.5px 0 0 var(--black, #2e2e2e), inset 1.5px 1.5px 0 0 white, inset -3px -3px 0 0 var(--darkprimary, #dcafdd), inset 3px 3px 0 0 var(--secondary, #ffbbf5)',
        }}
      />
      <div
        onPointerDown={handlePointerDown}
        style={{
          position: 'absolute',
          left: 0,
          top: 26.8 + thumbTop,
          width: 24,
          height: thumbMinSize,
          background: dragging ? t.color.darkPrimary : t.color.lightPrimary,
          boxShadow:
            'inset -1.5px -1.5px 0 0 var(--black, #2e2e2e), inset 1.5px 1.5px 0 0 var(--lightprimary, #ffd3fb), inset -3px -3px 0 0 var(--darkprimary, #dcafdd), inset 3px 3px 0 0 white',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />
      <div style={{ ...btnStyle, top: trackHeight - 27 }}>
        <ChevronDown size={18} color={t.color.black} />
      </div>
    </div>
  )
}
