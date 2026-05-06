import type { CSSProperties, ReactNode } from 'react'

interface SunkenPanelProps {
  style?: CSSProperties
  children?: ReactNode
}

export function SunkenPanel({ style, children }: SunkenPanelProps) {
  return (
    <div
      data-pdui-widget="SunkenPanel"
      style={{
        flex: 1,
        minHeight: 0,
        backgroundColor: '#000',
        borderWidth: '0 1px 1px 0',
        borderStyle: 'solid',
        borderColor: '#fff',
        padding: '1px 1px 1px 0',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
