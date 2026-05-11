import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface ScrollBoxProps {
  style?: CSSProperties
  children?: ReactNode
}

export function ScrollBox({ style, children }: ScrollBoxProps) {
  const t = tokens
  return (
    <div
      data-pdui-widget="ScrollBox"
      style={{
        margin: `${t.spacing.borderWidth} 0 0 ${t.spacing.borderWidth}`,
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        outline: 'none',
        borderColor: t.color.darkPrimary,
        borderStyle: 'solid',
        borderWidth: t.spacing.borderWidthLg,
        boxSizing: 'border-box',
        backgroundColor: '#ffffff',
        overflowY: 'auto',
        overflowX: 'hidden',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
