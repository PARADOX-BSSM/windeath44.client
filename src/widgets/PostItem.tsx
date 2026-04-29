import type { CSSProperties, ReactNode } from 'react'
import { tokens } from './tokens'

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

  return (
    <div
      data-pdui-widget="PostItem"
      onClick={onClick}
      style={{
        display: 'flex',
        gap: 9,
        alignItems: 'flex-start',
        padding: '12px 15px',
        background: t.color.white,
        borderBottom: '1px solid #ccc',
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      <div
        style={{
          width: 45,
          height: 45,
          flexShrink: 0,
          overflow: 'hidden',
          borderRadius: 0,
        }}
      >
        {avatar ?? <div style={{ width: 45, height: 45, background: '#eee' }} />}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          alignItems: 'flex-start',
          padding: '0 7px',
          fontFamily: t.font.family,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', padding: '5px 0' }}>
          <span style={{ color: '#9a5a95', fontSize: 12 }}>{username}</span>
          <span style={{ color: t.color.darkPrimary, fontSize: 10 }}>@{handle}</span>
        </div>
        <span style={{ color: t.color.black, fontSize: 12, lineHeight: 'normal' }}>{content}</span>
      </div>
    </div>
  )
}
