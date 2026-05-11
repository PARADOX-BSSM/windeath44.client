import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

const u = (v: number, unit: 'vw' | 'vh' = 'vw') => `calc(${v} * var(--${unit}))`

interface PostItemProps {
  avatar?: ReactNode
  username: string
  handle: string
  content: string
  style?: CSSProperties
  onClick?: () => void
}

export function PostItem({ avatar, username, handle, content, style, onClick }: PostItemProps) {
  const t = tokens
  const avatarSize = u(30, 'vh')

  return (
    <div
      data-pdui-widget="PostItem"
      onClick={onClick}
      style={{
        display: 'flex',
        gap: t.spacing.widgetGap,
        alignItems: 'flex-start',
        padding: `${u(8, 'vh')} ${u(10, 'vh')}`,
        background: t.color.white,
        borderBottom: `${t.spacing.borderWidth} solid #ccc`,
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      <div
        style={{
          width: avatarSize,
          height: avatarSize,
          flexShrink: 0,
          overflow: 'hidden',
          borderRadius: 0,
        }}
      >
        {avatar ?? <div style={{ width: avatarSize, height: avatarSize, background: '#eee' }} />}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: u(2, 'vh'),
          alignItems: 'flex-start',
          padding: `0 ${u(5, 'vh')}`,
          fontFamily: t.font.family,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', gap: u(5), alignItems: 'flex-end', padding: `${u(3, 'vh')} 0` }}>
          <span style={{ color: '#9a5a95', fontSize: t.font.size.sm }}>{username}</span>
          <span style={{ color: t.color.darkPrimary, fontSize: u(7, 'vh') }}>@{handle}</span>
        </div>
        <span style={{ color: t.color.black, fontSize: t.font.size.sm, lineHeight: 'normal' }}>{content}</span>
      </div>
    </div>
  )
}
