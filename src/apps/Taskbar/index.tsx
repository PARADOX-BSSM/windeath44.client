import { useEffect, useState } from 'react'
import { useWindowManager } from '@windeath44/core/window'
import { useNotifications } from '@windeath44/core/notifications'

interface MenuItem {
  id: string
  icon: string
  label: string
  hasSubmenu?: boolean
  onClick?: () => void
}

const menuItems: MenuItem[] = [
  { id: 'programs', icon: '📁', label: '프로그램', hasSubmenu: true },
  { id: 'memorial', icon: '🕯️', label: '추모관', hasSubmenu: true },
  { id: 'search', icon: '🔍', label: '추모관 검색' },
  { id: 'settings', icon: '⚙️', label: '설정' },
  { id: 'my-computer', icon: '💻', label: '내 컴퓨터' },
  { id: 'help', icon: '❓', label: '도움말' },
]

function Clock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="taskbar-clock-text">
      {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </span>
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
          {n.icon ? (typeof n.icon === 'string' && n.icon.startsWith('http') ? <img src={n.icon} alt="" /> : <span>{n.icon}</span>) : <span>🔔</span>}
        </div>
      </div>
      {notifications.slice(1).map((notif) => (
        <div key={notif.id} className="taskbar-tray-notification-icon">
          {notif.icon ? (typeof notif.icon === 'string' && notif.icon.startsWith('http') ? <img src={notif.icon} alt="" /> : <span>{notif.icon}</span>) : <span>🔔</span>}
        </div>
      ))}
    </div>
  )
}

function NotificationBalloon({ notification: n, onDismiss }: { notification: { id: string; title: string; body?: string; icon?: string }; onDismiss: () => void }) {
  return (
    <div className="taskbar-balloon">
      <div className="taskbar-balloon-tail" />
      <div className="taskbar-balloon-icon">
        {n.icon ? (typeof n.icon === 'string' && n.icon.startsWith('http') ? <img src={n.icon} alt="" /> : <span>{n.icon}</span>) : <span>🔔</span>}
      </div>
      <div className="taskbar-balloon-body">
        <div className="taskbar-balloon-title">{n.title}</div>
        {n.body && <div className="taskbar-balloon-desc">{n.body}</div>}
      </div>
      <button className="taskbar-balloon-close" onClick={onDismiss}>✕</button>
    </div>
  )
}

function StartMenu({ onItemClick, onClose }: { onItemClick: (item: MenuItem) => void; onClose: () => void }) {
  return (
    <>
      {/* Overlay and menu use position:fixed scoped to the 4:3 surface via transform:translateZ(0) */}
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
              <div className="start-menu-item-icon">{item.icon}</div>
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

export function Taskbar({ onMenuItemClick }: { onMenuItemClick?: (item: MenuItem) => void }) {
  const { windows, restore, focus } = useWindowManager()
  const [startOpen, setStartOpen] = useState(false)

  return (
    <div className="taskbar">
      {startOpen && (
        <StartMenu
          onItemClick={(item) => {
            onMenuItemClick?.(item)
          }}
          onClose={() => setStartOpen(false)}
        />
      )}
      <button className="taskbar-start" onClick={() => setStartOpen(!startOpen)}>
        <span className="taskbar-start-text">시작</span>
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
              {win.icon ? <img src={win.icon} alt="" /> : <span>📁</span>}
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
