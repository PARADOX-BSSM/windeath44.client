export function ChevronDown({ size, color = '#2e2e2e' }: { size?: number | string; color?: string }) {
  const s = size ?? 12
  return (
    <svg width={s} height={s} viewBox="0 0 12 12" fill="none">
      <path d="M2 4L6 8L10 4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CloseIcon({ size, color = '#e774dd' }: { size?: number | string; color?: string }) {
  const s = size ?? 15
  return (
    <svg width={s} height={s} viewBox="0 0 15 15" fill="none">
      <path d="M2 2L13 13M13 2L2 13" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function MinimizeIcon({ width, height, color = '#e774dd' }: { width?: number | string; height?: number | string; color?: string }) {
  return (
    <div style={{ width: width ?? 10, height: height ?? 2.5, backgroundColor: color }} />
  )
}

export function MaximizeIcon({ size, color = '#e774dd' }: { size?: number | string; color?: string }) {
  return (
    <div
      style={{
        width: size ?? 15,
        height: size ?? 15,
        border: `2.5px solid ${color}`,
      }}
    />
  )
}
