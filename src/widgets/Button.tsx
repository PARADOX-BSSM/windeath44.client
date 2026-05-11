import type { CSSProperties } from 'react'
import { useState } from 'react'
import { tokens } from './tokens'

interface ButtonProps {
  id?: string
  label: string
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  style?: CSSProperties
  onClick?: () => void
}

export function Button({
  label,
  variant = 'primary',
  disabled,
  style,
  onClick,
}: ButtonProps) {
  const t = tokens
  const [pressed, setPressed] = useState(false)
  const isPrimary = variant === 'primary'

  const shadow = pressed
    ? t.shadow.buttonDown
    : isPrimary ? t.shadow.buttonUp : t.shadow.buttonSecondary

  return (
    <button
      data-pdui-widget="Button"
      data-variant={variant}
      disabled={disabled}
      onClick={onClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${t.spacing.buttonPaddingY} ${t.spacing.buttonPaddingX}`,
        border: 'none',
        outline: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: t.font.family,
        fontSize: t.font.size.lg,
        lineHeight: 'normal',
        color: isPrimary ? t.color.black : t.color.darkPrimary,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        background: t.color.lightPrimary,
        boxShadow: shadow,
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {label}
    </button>
  )
}
