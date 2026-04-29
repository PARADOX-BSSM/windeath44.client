import { useEffect, useState } from 'react'
import { useWindowManager } from '@windeath44/core/window'
import { useNotifications } from '@windeath44/core/notifications'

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

export function Taskbar() {
  const { windows, restore, focus } = useWindowManager()

  return (
    <div className="taskbar">
      <div className="taskbar-start">
        <span className="taskbar-start-text">시작</span>
      </div>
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
