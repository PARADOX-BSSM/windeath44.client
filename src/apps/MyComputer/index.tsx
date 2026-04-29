import { useMemo, type ComponentType } from 'react'
import { PduiParser, PduiRenderer, defaultRegistry } from '@windeath44/core/pdui'
import myComputerDoc from './MyComputer.pdui.json'

const t = {
  black: '#2e2e2e',
  white: '#ffffff',
  lightPrimary: '#ffd3fb',
  darkPrimary: '#dcafdd',
  secondary: '#ffbbf5',
  titleBar: '#e774dd',
  fontFamily: "'Galmuri11', sans-serif",
  fontFamilyBold: "'DOSIyagiBoldface', sans-serif",
}

const appRegistry = defaultRegistry.extend()

const recentVisits = [
  { id: '1', name: '호시노\n아이' },
  { id: '2', name: '야가미\n라이토' },
  { id: '3', name: '포트거스 D. 에이스' },
  { id: '4', name: '사토\n카즈마' },
]

const postsData = [
  { id: '1', username: '방태양', handle: 'noah_byte', content: '너무슬푸다ㅜㅜㅜㅜ' },
  { id: '2', username: '방태양', handle: 'noah_byte', content: '아니 이건 진짜 아니지. 살려내라.' },
  { id: '3', username: '방태양', handle: 'noah_byte', content: '아니 얘가 벌써 죽는다고?' },
]

function ProfileSection({ name }: { name?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9, alignItems: 'center', width: 116, flexShrink: 0 }}>
      <div style={{ width: 116, height: 116, background: '#eee' }} />
      <p style={{ fontFamily: t.fontFamilyBold, fontSize: 23, color: t.black, textAlign: 'center', lineHeight: 'normal', margin: 0 }}>
        {name}
      </p>
    </div>
  )
}
appRegistry.register('ProfileSection', ProfileSection as ComponentType<Record<string, unknown>>)

function IconGrid() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '21.6px', alignItems: 'flex-start', padding: 13, flex: 1, minWidth: 0 }}>
      {recentVisits.map((item) => (
        <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 9, alignItems: 'center', justifyContent: 'center', width: 86.25 }}>
          <div style={{ width: 48, height: 48, background: '#ddd' }} />
          <span style={{ fontFamily: t.fontFamily, fontSize: 16.5, lineHeight: '18px', color: t.black, textAlign: 'center', whiteSpace: 'pre-line' }}>
            {item.name}
          </span>
        </div>
      ))}
    </div>
  )
}
appRegistry.register('IconGrid', IconGrid as ComponentType<Record<string, unknown>>)

function PostList() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
      {postsData.map((post) => (
        <div key={post.id} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', padding: '12px 15px', background: t.white, borderBottom: '1px solid #ccc' }}>
          <div style={{ width: 45, height: 45, background: '#eee', flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '0 7px', fontFamily: t.fontFamily, overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', padding: '5px 0' }}>
              <span style={{ color: '#9a5a95', fontSize: 12 }}>{post.username}</span>
              <span style={{ color: t.darkPrimary, fontSize: 10 }}>@{post.handle}</span>
            </div>
            <span style={{ color: t.black, fontSize: 12 }}>{post.content}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
appRegistry.register('PostList', PostList as ComponentType<Record<string, unknown>>)

function ScrollBar({ height }: { height?: number }) {
  const h = height ?? 186
  return (
    <div style={{ width: 24, height: h, background: t.secondary, position: 'relative', flexShrink: 0 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 24, height: 27, background: t.lightPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 #ffd3fb, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 white' }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>▲</span>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 27, width: 24, height: h - 54, background: t.lightPrimary, boxShadow: 'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 white, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 #ffbbf5' }} />
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: 24, height: 27, background: t.lightPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset -1.5px -1.5px 0 0 #2e2e2e, inset 1.5px 1.5px 0 0 #ffd3fb, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 white' }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>▼</span>
      </div>
    </div>
  )
}
appRegistry.register('ScrollBar', ScrollBar as ComponentType<Record<string, unknown>>)

export function MyComputer() {
  const doc = useMemo(() => PduiParser.parse(JSON.stringify(myComputerDoc)), [])
  return <PduiRenderer document={doc} registry={appRegistry} />
}