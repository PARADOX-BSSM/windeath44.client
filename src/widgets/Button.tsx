import type { CSSProperties } from 'react'
import { tokens } from './tokens'

interface ButtonProps {
  id?: string
  label: string
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  style?: CSSProperties
  onClick?: () => void
  scale?: number
}

export function Button({
  label,
  variant = 'primary',
  disabled,
  style,
  onClick,
  scale = 1,
}: ButtonProps) {
  const t = tokens
  const s = scale

  const isPrimary = variant === 'primary'

  return (
    <button
      data-pdui-widget="Button"
      data-variant={variant}
      disabled={disabled}
      onClick={onClick}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${t.spacing.buttonPaddingY * s}px ${t.spacing.buttonPaddingX * s}px`,
        border: 'none',
        outline: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: t.font.family,
        fontSize: t.font.size.lg * s,
        lineHeight: `${t.font.lineHeight.lg}px`,
        color: isPrimary ? t.color.black : t.color.darkPrimary,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        background: isPrimary ? t.color.lightPrimary : t.color.lightPrimary,
        boxShadow: isPrimary ? t.shadow.buttonPrimary : t.shadow.buttonSecondary,
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {label}
    </button>
  )
}
