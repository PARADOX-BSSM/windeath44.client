import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface WindowFrameProps {
  style?: CSSProperties
  children?: ReactNode
  scale?: number
}

export function WindowFrame({ style, children, scale = 1 }: WindowFrameProps) {
  const t = tokens
  const s = scale

  return (
    <div
      data-pdui-widget="WindowFrame"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: t.spacing.windowGap * s,
        alignItems: 'center',
        padding: `${t.spacing.windowPadding * s}px ${30 * s}px`,
        position: 'relative',
        background: t.color.lightPrimary,
        boxShadow: t.shadow.windowFrame,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
