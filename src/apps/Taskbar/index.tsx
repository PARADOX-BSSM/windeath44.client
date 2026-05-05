import { useEffect, useState } from 'react';
import { useWindowManager } from '@windeath44/core/window';
import { useNotifications } from '@windeath44/core/notifications';

// Taskbar 앱 메니페스트
export const appManifest = {
  id: 'app.taskbar',
  name: 'Taskbar',
  displayName: '작업표시줄',
  version: '1.0.0',
  kind: 'app' as const,
  autoStart: true,
  dependencies: ['app.discover'],
};

interface MenuItem {
  id: string
  icon: string
  label: string
  hasSubmenu?: boolean
  onClick?: () => void
}

const menuItems: MenuItem[] = [
  { id: 'memorial',   icon: '/assets/apps/memorial.svg',    label: '추모관',      hasSubmenu: true },
  { id: 'community',  icon: '/assets/apps/community.svg',   label: '커뮤니티',    hasSubmenu: true },
  { id: 'search',     icon: '/assets/apps/search.svg',      label: '추모관 검색' },
  { id: 'chatbot',    icon: '/assets/apps/chatbot.svg',      label: '채팅봇' },
  { id: 'settings',   icon: '/assets/apps/settings.svg',    label: '설정' },
  { id: 'my-computer',icon: '/assets/apps/my-computer.svg', label: '내 컴퓨터' },
]

function Icon({ src, size = 24 }: { src: string; size?: number }) {
  if (src.startsWith('/') || src.startsWith('http')) {
    return <img src={src} alt="" width={size} height={size} draggable={false} />
  }
  return <span style={{ fontSize: size }}>{src}</span>
}

function Clock() {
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

function NotificationBalloon({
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
        <Icon src={n.icon ?? '🔔'} size={24} />
      </div>
      <div className="taskbar-balloon-body">
        <div className="taskbar-balloon-title">{n.title}</div>
        {n.body && <div className="taskbar-balloon-desc">{n.body}</div>}
      </div>
      <button className="taskbar-balloon-close" onClick={onDismiss}>✕</button>
    </div>
  )
}

function TrayNotifications() {
  const { notifications, dismiss } = useNotifications()
  if (notifications.length === 0) return null

  const n = notifications[0]

  return (
    <div className="taskbar-tray-notifications">
      <div className="taskbar-tray-notification-wrapper">
        <NotificationBalloon notification={n} onDismiss={() => dismiss(n.id)} />
        <div className="taskbar-tray-notification-icon">
          <Icon src={n.icon ?? '🔔'} size={16} />
        </div>
      </div>
      {notifications.slice(1).map((notif) => (
        <div key={notif.id} className="taskbar-tray-notification-icon">
          <Icon src={notif.icon ?? '🔔'} size={16} />
        </div>
      ))}
    </div>
  )
}

function StartMenu({
  onItemClick,
  onClose,
}: {
  onItemClick: (item: MenuItem) => void
  onClose: () => void
}) {
  return (
    <>
      <div className="start-menu-overlay" onClick={onClose} />
      <div className="start-menu">
        <div className="start-menu-sidebar" />
        <div className="start-menu-content">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className="start-menu-item"
              onClick={() => { onItemClick(item); onClose() }}
            >
              <div className="start-menu-item-icon">
                <Icon src={item.icon} size={28} />
              </div>
              <span className="start-menu-item-label">{item.label}</span>
              {item.hasSubmenu && <span className="start-menu-item-arrow">▶</span>}
            </button>
          ))}
          <div className="start-menu-divider" />
          <button className="start-menu-item" onClick={onClose}>
            <div className="start-menu-item-icon">⏻</div>
            <span className="start-menu-item-label">시스템 종료...</span>
          </button>
        </div>
      </div>
    </>
  )
}

interface TaskbarAppProps {
  pid: number;
  onMenuItemClick?: (item: MenuItem) => void;
}

export function TaskbarApp({ pid, onMenuItemClick }: TaskbarAppProps) {
  const { windows, restore, focus } = useWindowManager()
  const [startOpen, setStartOpen] = useState(false)

  return (
    <div className="taskbar">
      {startOpen && (
        <StartMenu
          onItemClick={(item) => onMenuItemClick?.(item)}
          onClose={() => setStartOpen(false)}
        />
      )}

      <button className="taskbar-start" onClick={() => setStartOpen(!startOpen)}>
        <img
          className="taskbar-start-img"
          src="/assets/system/Start.svg"
          alt="시작"
          draggable={false}
        />
      </button>

      <div className="taskbar-tabs">
        {windows.map((win) => (
          <button
            key={win.id}
            className={`taskbar-tab ${win.status === 'minimized' ? 'minimized' : 'active'}`}
            onClick={() => {
              if (win.status === 'minimized') restore(win.id)
              else focus(win.id)
            }}
          >
            <div className="taskbar-tab-icon">
              <Icon src={win.icon ?? '📁'} size={20} />
            </div>
            <span className="taskbar-tab-label">{win.title}</span>
          </button>
        ))}
      </div>

      <div className="taskbar-tray">
        <TrayNotifications />
        <div className="taskbar-clock">
          <Clock />
        </div>
      </div>
    </div>
  )
}

export type { MenuItem }
