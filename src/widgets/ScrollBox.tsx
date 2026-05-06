import type { CSSProperties, ReactNode } from 'react'

interface ScrollBoxProps {
  style?: CSSProperties
  children?: ReactNode
}

export function ScrollBox({ style, children }: ScrollBoxProps) {
  return (
    <div
      data-pdui-widget="ScrollBox"
      style={{
        margin: '1px 0 0 1px',
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        outline: 'none',
        borderColor: '#dcafdd',
        borderStyle: 'solid',
        borderWidth: '1.8px',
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
