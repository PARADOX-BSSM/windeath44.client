import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

interface ProfileCardProps {
  imageUrl?: string
  name: string
  style?: CSSProperties
}

export function ProfileCard({ imageUrl, name, style }: ProfileCardProps) {
  const t = tokens
  return (
    <div
      data-pdui-widget="ProfileCard"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 9,
        width: 116,
        flexShrink: 0,
        ...style,
      }}
    >
      <div
        style={{
          width: 116,
          height: 116,
          backgroundColor: '#eee',
          backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <p
        style={{
          fontFamily: t.font.family,
          fontSize: t.font.size.lg,
          color: t.color.black,
          textAlign: 'center',
          lineHeight: 'normal',
          margin: 0,
        }}
      >
        {name}
      </p>
    </div>
  )
}
