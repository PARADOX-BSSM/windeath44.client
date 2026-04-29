import type { CSSProperties } from 'react'
import { tokens } from './tokens'

interface InputProps {
  id?: string
  label?: string
  placeholder?: string
  value?: string
  disabled?: boolean
  style?: CSSProperties
  onChange?: (v: string) => void
  scale?: number
}

export function Input({
  id,
  label,
  placeholder,
  value,
  disabled,
  style,
  onChange,
  scale = 1,
}: InputProps) {
  const t = tokens
  const s = scale

  return (
    <div
      data-pdui-widget="Input"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: t.spacing.labelGap * s,
        alignItems: 'flex-start',
        width: '100%',
        ...style,
      }}
    >
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <span
            style={{
              fontFamily: t.font.family,
              fontSize: t.font.size.sm * s,
              lineHeight: `${t.font.lineHeight.sm * s}px`,
              color: t.color.black,
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        </div>
      )}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: t.size.inputHeight * s,
          boxSizing: 'border-box',
        }}
      >
        <input
          id={id}
          placeholder={placeholder}
          defaultValue={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            padding: `${t.spacing.inputPaddingY * s}px ${2 * s}px ${t.spacing.inputPaddingY * s}px ${t.spacing.inputPaddingX * s}px`,
            border: 'none',
            outline: 'none',
            fontFamily: t.font.family,
            fontSize: t.font.size.sm * s,
            lineHeight: `${t.font.lineHeight.sm * s}px`,
            color: t.color.black,
            background: t.color.white,
            boxSizing: 'border-box',
            boxShadow: t.shadow.inset,
          }}
        />
      </div>
    </div>
  )
}
