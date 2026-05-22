import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface SunkenPanelProps {
  style?: CSSProperties
  children?: ReactNode
}

export function SunkenPanel({ style, children }: SunkenPanelProps) {
  const t = tokens
  return (
    <div
      data-pdui-widget="SunkenPanel"
      style={{
        flex: 1,
        minHeight: 0,
        width: '100%',
        backgroundColor: t.color.white,
        boxShadow: t.shadow.inset,
        boxSizing: 'border-box',
        padding: 3,
        overflowY: 'auto',
        overflowX: 'hidden',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
