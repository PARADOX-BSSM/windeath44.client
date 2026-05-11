import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'
import { usePduiData } from '@windeath44/core/pdui'

interface ProfileCardProps {
  imageUrl?: string
  name?: string
  style?: CSSProperties
}

export function ProfileCard({ imageUrl, name, style }: ProfileCardProps) {
  const t = tokens
  const data = usePduiData()
  const displayName = name ?? String(data.userName ?? '게스트')
  const img = imageUrl ?? String(data.userProfile ?? '')
  return (
    <div
      data-pdui-widget="ProfileCard"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: t.spacing.widgetGap,
        width: t.spacing.profileCardSize,
        flexShrink: 0,
        ...style,
      }}
    >
      <div
        style={{
          width: t.spacing.profileCardSize,
          height: t.spacing.profileCardSize,
          backgroundColor: '#eee',
          backgroundImage: img ? `url(${img})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `${t.spacing.profileBorder} solid #e774dd`,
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
        {displayName}
      </p>
    </div>
  )
}
