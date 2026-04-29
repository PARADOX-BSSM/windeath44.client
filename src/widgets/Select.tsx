import type { CSSProperties } from 'react'
import { useState } from 'react'
import { tokens } from './tokens'
import { ChevronDown } from './icons'

interface SelectProps {
  id?: string
  label?: string
  options?: { value: string; label: string }[]
  value?: string
  disabled?: boolean
  style?: CSSProperties
  onChange?: (v: string) => void
  scale?: number
}

export function Select({
  id,
  label,
  options = [],
  value,
  disabled,
  style,
  onChange,
  scale = 1,
}: SelectProps) {
  const t = tokens
  const s = scale
  const [open, setOpen] = useState(false)

  const selected = options.find((o) => o.value === value)
  const displayText = selected?.label ?? value ?? ''

  return (
    <div
      data-pdui-widget="Select"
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
        }}
      >
        <button
          id={id}
          disabled={disabled}
          onClick={() => setOpen(!open)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 8 * s,
            padding: `${t.spacing.inputPaddingY * s}px ${2 * s}px ${t.spacing.inputPaddingY * s}px ${5 * s}px`,
            border: 'none',
            outline: 'none',
            fontFamily: t.font.family,
            fontSize: t.font.size.sm * s,
            lineHeight: `${t.font.lineHeight.sm * s}px`,
            color: t.color.black,
            background: t.color.white,
            cursor: disabled ? 'not-allowed' : 'pointer',
            textAlign: 'left',
            boxShadow: t.shadow.insetDropdown,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {displayText}
          </span>
        </button>

        <div
          style={{
            position: 'absolute',
            right: 2 * s,
            top: 2 * s,
            width: t.size.dropdownBtnWidth * s,
            height: t.size.dropdownBtnHeight * s,
            background: t.color.lightPrimary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: t.shadow.dropdownBtn,
            pointerEvents: 'none',
          }}
        >
          <ChevronDown size={12 * s} color={t.color.black} />
        </div>

        {open && !disabled && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              zIndex: 9999,
              background: t.color.white,
              boxShadow: t.shadow.inset,
              marginTop: 2 * s,
            }}
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange?.(opt.value)
                  setOpen(false)
                }}
                style={{
                  padding: `${4 * s}px ${8 * s}px`,
                  fontFamily: t.font.family,
                  fontSize: t.font.size.sm * s,
                  color: t.color.black,
                  cursor: 'pointer',
                  background: value === opt.value ? t.color.lightPrimary : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (value !== opt.value) e.currentTarget.style.background = t.color.lightPrimary
                }}
                onMouseLeave={(e) => {
                  if (value !== opt.value) e.currentTarget.style.background = 'transparent'
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
