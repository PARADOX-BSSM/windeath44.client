export function ChevronDown({ size = 12, color = '#2e2e2e' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <path d="M2 4L6 8L10 4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CloseIcon({ size = 15, color = '#e774dd' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 15 15" fill="none">
      <path d="M2 2L13 13M13 2L2 13" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function MinimizeIcon({ width = 10, height = 2.5, color = '#e774dd' }: { width?: number; height?: number; color?: string }) {
  return (
    <div style={{ width, height, backgroundColor: color }} />
  )
}

export function MaximizeIcon({ size = 15, color = '#e774dd' }: { size?: number; color?: string }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `2.5px solid ${color}`,
      }}
    />
  )
}
