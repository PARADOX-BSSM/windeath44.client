import { useEffect, useState } from 'react';
import { useNotifications } from '@windeath44/core/notifications';

const DEFAULT_ICON = '/assets/apps/black_stone.svg'

export interface MenuItem {
  id: string
  icon: string
  label: string
}

export function Icon({ src, size = 24 }: { src: string; size?: number }) {
  if (src.startsWith('/') || src.startsWith('http')) {
    return <img src={src} alt="" width={size} height={size} draggable={false} />
  }
  return <span style={{ fontSize: size }}>{src}</span>
}

export function Clock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="taskbar-clock-text">
      {time.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })}
    </span>
  )
}

export function NotificationBalloon({
  notification: n,
  onDismiss,
}: {
  notification: { id: string; title: string; body?: string; icon?: string }
  onDismiss: () => void
}) {
  return (
    <div className="taskbar-balloon">
      <div className="taskbar-balloon-tail" />
      <div className="taskbar-balloon-icon">
        <Icon src={n.icon ?? DEFAULT_ICON} size={24} />
      </div>
      <div className="taskbar-balloon-body">
        <div className="taskbar-balloon-title">{n.title}</div>
        {n.body && <div className="taskbar-balloon-desc">{n.body}</div>}
      </div>
      <button className="taskbar-balloon-close" aria-label="알림 닫기" onClick={onDismiss}>✕</button>
    </div>
  )
}

export function TrayNotifications() {
  const { notifications, dismiss } = useNotifications()
  if (notifications.length === 0) return null

  const n = notifications[0]

  return (
    <div className="taskbar-tray-notifications">
      <div className="taskbar-tray-notification-wrapper">
        <NotificationBalloon notification={n} onDismiss={() => dismiss(n.id)} />
        <div className="taskbar-tray-notification-icon">
          <Icon src={n.icon ?? DEFAULT_ICON} size={16} />
        </div>
      </div>
      {notifications.slice(1).map((notif) => (
        <div key={notif.id} className="taskbar-tray-notification-icon">
          <Icon src={notif.icon ?? DEFAULT_ICON} size={16} />
        </div>
      ))}
    </div>
  )
}

export interface DesktopSwitcherProps {
  count: number
  current: number
  open: boolean
  onToggle: () => void
  onSwitch: (index: number) => void
  onAdd: () => void
  onRemove: () => void
}

/** 기존 클라이언트의 가상 데스크탑 버튼. 펼치면 [1]…[N][＋][－][<] */
export function DesktopSwitcher({ count, current, open, onToggle, onSwitch, onAdd, onRemove }: DesktopSwitcherProps) {
  return (
    <div className="taskbar-desktops">
      {open && (
        <>
          {Array.from({ length: count }, (_, index) => (
            <button
              key={index}
              className={`taskbar-tab taskbar-desktop${index === current ? ' active' : ''}`}
              aria-label={`데스크탑 ${index + 1}`}
              aria-pressed={index === current}
              onClick={() => onSwitch(index)}
            >
              {index + 1}
            </button>
          ))}
          <button className="taskbar-tab taskbar-desktop" aria-label="데스크탑 추가" onClick={onAdd}>＋</button>
          <button className="taskbar-tab taskbar-desktop" aria-label="마지막 데스크탑 삭제" onClick={onRemove}>－</button>
        </>
      )}
      <button
        className={`taskbar-tab taskbar-desktop${open ? ' active' : ''}`}
        aria-label={open ? '가상 데스크탑 접기' : '가상 데스크탑 펼치기'}
        aria-expanded={open}
        onClick={onToggle}
      >
        {open ? '<' : '>'}
      </button>
    </div>
  )
}

export function StartMenu({
  items,
  isLoggedIn,
  userLabel,
  onItemClick,
  onAuth,
  onShutdown,
  onClose,
}: {
  items: MenuItem[]
  isLoggedIn: boolean
  userLabel: string
  onItemClick: (item: MenuItem) => void
  onAuth: () => void
  onShutdown: () => void
  onClose: () => void
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const run = (action: () => void) => () => { action(); onClose() }

  return (
    <>
      <div className="start-menu-overlay" onClick={onClose} />
      <div className="start-menu">
        <div className="start-menu-sidebar"><span>windeath44</span></div>
        <div className="start-menu-content">
          <div className="start-menu-user">{userLabel}</div>
          <div className="start-menu-app-list">
            {items.map((item) => (
              <button key={item.id} className="start-menu-item" onClick={run(() => onItemClick(item))}>
                <div className="start-menu-item-icon">
                  <Icon src={item.icon} size={28} />
                </div>
                <span className="start-menu-item-label">{item.label}</span>
              </button>
            ))}
          </div>
          <div className="start-menu-divider" />
          <button className="start-menu-item" onClick={run(onAuth)}>
            <div className="start-menu-item-icon"><Icon src={isLoggedIn ? '/assets/system/logout.svg' : '/assets/system/login.svg'} size={28} /></div>
            <span className="start-menu-item-label">{isLoggedIn ? '로그아웃' : '로그인'}</span>
          </button>
          <button className="start-menu-item" onClick={run(onShutdown)}>
            <div className="start-menu-item-icon"><Icon src="/assets/system/shutdown.svg" size={28} /></div>
            <span className="start-menu-item-label">시스템 종료...</span>
          </button>
        </div>
      </div>
    </>
  )
}

export function ShutdownScreen() {
  return (
    <button className="boot-screen shutdown-screen" autoFocus onClick={() => window.location.reload()}>
      이제 컴퓨터를 끄셔도 됩니다.
      <small>누르면 다시 켜집니다.</small>
    </button>
  )
}
