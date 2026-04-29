import type { CSSProperties, ReactNode } from 'react'
import { useRef, useCallback } from 'react'
import { tokens } from './tokens'
import { CloseIcon, MinimizeIcon, MaximizeIcon } from './icons'

interface WindowChromeProps {
  title: string
  icon?: ReactNode
  style?: CSSProperties
  children?: ReactNode
  onClose?: () => void
  onMinimize?: () => void
  onMaximize?: () => void
  onMove?: (delta: { dx: number; dy: number }) => void
}

export function WindowChrome({
  title,
  icon,
  style,
  children,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
}: WindowChromeProps) {
  const t = tokens
  const dragStart = useRef<{ x: number; y: number } | null>(null)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return
      e.preventDefault()
      dragStart.current = { x: e.clientX, y: e.clientY }
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)

      const handleMove = (ev: PointerEvent) => {
        if (!dragStart.current) return
        const dx = ev.clientX - dragStart.current.x
        const dy = ev.clientY - dragStart.current.y
        dragStart.current = { x: ev.clientX, y: ev.clientY }
        onMove?.({ dx, dy })
      }
      const handleUp = () => {
        dragStart.current = null
        window.removeEventListener('pointermove', handleMove)
        window.removeEventListener('pointerup', handleUp)
      }
      window.addEventListener('pointermove', handleMove)
      window.addEventListener('pointerup', handleUp)
    },
    [onMove],
  )

  const btnStyle: CSSProperties = {
    width: 26,
    height: 26,
    border: `2.5px solid ${t.color.titleBar}`,
    background: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    outline: 'none',
    boxSizing: 'border-box',
    flexShrink: 0,
  }

  return (
    <div
      data-pdui-widget="WindowChrome"
      style={{
        display: 'flex',
        flexDirection: 'column',
        border: `2.5px solid ${t.color.primary}`,
        background: t.color.white,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        onPointerDown={handlePointerDown}
        style={{
          background: t.color.titleBarBg,
          border: `2.5px solid ${t.color.titleBar}`,
          borderBottom: 'none',
          height: 34,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2.5px 8px',
          boxSizing: 'border-box',
          overflow: 'hidden',
          cursor: 'grab',
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {icon && <div style={{ width: 24, height: 20 }}>{icon}</div>}
          <span
            style={{
              fontFamily: "'DOSIyagiBoldface', sans-serif",
              fontSize: 26,
              color: t.color.titleText,
              whiteSpace: 'nowrap',
              lineHeight: 'normal',
            }}
          >
            {title}
          </span>
        </div>
        <div style={{ display: 'flex' }}>
          <button onClick={onMinimize} style={btnStyle} aria-label="Minimize">
            <MinimizeIcon width={10} height={2.5} color={t.color.titleBar} />
          </button>
          <button onClick={onMaximize} style={btnStyle} aria-label="Maximize">
            <MaximizeIcon size={15} color={t.color.titleBar} />
          </button>
          <button onClick={onClose} style={{ ...btnStyle }} aria-label="Close">
            <CloseIcon size={15} color={t.color.titleBar} />
          </button>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          border: `2.5px solid ${t.color.titleBar}`,
          borderTop: 'none',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>
    </div>
  )
}
