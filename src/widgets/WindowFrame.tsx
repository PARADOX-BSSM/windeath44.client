import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface WindowFrameProps {
  style?: CSSProperties
  children?: ReactNode
}

export function WindowFrame({ style, children }: WindowFrameProps) {
  const t = tokens

  return (
    <div
      data-pdui-widget="WindowFrame"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: t.spacing.windowGap,
        alignItems: 'center',
        padding: t.spacing.windowPadding,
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
