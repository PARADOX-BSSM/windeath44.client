import type { CSSProperties } from 'react'
import { tokens } from './tokens'

interface LabelProps {
  text: string
  fontSize?: number
  color?: string
  fontFamily?: string
  textAlign?: 'left' | 'center' | 'right'
  style?: CSSProperties
}

export function Label({
  text,
  fontSize = 20,
  color = tokens.color.black,
  fontFamily = tokens.font.family,
  textAlign = 'left',
  style,
}: LabelProps) {
  return (
    <p
      data-pdui-widget="Label"
      style={{
        fontFamily,
        fontSize,
        lineHeight: 'normal',
        color,
        textAlign,
        whiteSpace: 'nowrap',
        margin: 0,
        ...style,
      }}
    >
      {text}
    </p>
  )
}
