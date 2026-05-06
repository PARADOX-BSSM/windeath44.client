import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface IconGridItemProps {
  icon?: ReactNode
  label: string
  style?: CSSProperties
  onClick?: () => void
}

export function IconGridItem({ icon, label, style, onClick }: IconGridItemProps) {
  const t = tokens

  const iconEl = typeof icon === 'string'
    ? <img src={icon} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
    : icon ?? <div style={{ width: 48, height: 48 }} />

  const content = (
    <>
      <div
        style={{
          width: 48,
          height: 48,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {iconEl}
      </div>
      <div
        style={{
          fontFamily: t.font.family,
          fontSize: 16.5,
          lineHeight: '18px',
          color: t.color.black,
          textAlign: 'center',
          minWidth: '100%',
          width: 'min-content',
          whiteSpace: 'pre-line',
        }}
      >
        {label}
      </div>
    </>
  )

  if (onClick) {
    return (
      <button
        data-pdui-widget="IconGridItem"
        onClick={onClick}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          alignItems: 'center',
          justifyContent: 'center',
          width: 86.25,
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          outline: 'none',
          ...style,
        }}
      >
        {content}
      </button>
    )
  }

  return (
    <div
      data-pdui-widget="IconGridItem"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        alignItems: 'center',
        justifyContent: 'center',
        width: 86.25,
        ...style,
      }}
    >
      {content}
    </div>
  )
}
