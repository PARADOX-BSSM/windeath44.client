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
    ? <img src={icon} alt="" style={{ width: t.spacing.iconSize, height: t.spacing.iconSize, objectFit: 'contain' }} draggable={false} />
    : icon ?? <div style={{ width: t.spacing.iconSize, height: t.spacing.iconSize }} />

  const content = (
    <>
      <div
        style={{
          width: t.spacing.iconContainer,
          height: t.spacing.iconContainer,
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
          fontSize: t.font.size.md,
          lineHeight: 'normal',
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
          gap: t.spacing.widgetGap,
          alignItems: 'center',
          justifyContent: 'center',
          width: t.spacing.gridItemWidth,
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
        gap: t.spacing.widgetGap,
        alignItems: 'center',
        justifyContent: 'center',
        width: t.spacing.gridItemWidth,
        ...style,
      }}
    >
      {content}
    </div>
  )
}
