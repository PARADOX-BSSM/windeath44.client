import type { CSSProperties } from 'react'
import { tokens } from './tokens'

interface SectionTitleProps {
  text: string
  style?: CSSProperties
}

export function SectionTitle({ text, style }: SectionTitleProps) {
  const t = tokens
  return (
    <div
      data-pdui-widget="SectionTitle"
      style={{
        fontFamily: t.font.family,
        fontSize: t.font.size.lg,
        color: t.color.black,
        ...style,
      }}
    >
      {text}
    </div>
  )
}
