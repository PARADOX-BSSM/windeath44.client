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
        backgroundColor: '#000',
        borderWidth: `0 ${t.spacing.borderWidth} ${t.spacing.borderWidth} 0`,
        borderStyle: 'solid',
        borderColor: '#fff',
        padding: `${t.spacing.borderWidth} ${t.spacing.borderWidth} ${t.spacing.borderWidth} 0`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
