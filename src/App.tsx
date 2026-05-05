import { Desktop } from '@windeath44/core/shell'
import { useWindowManager, Window } from '@windeath44/core/window'
import { useNotifications } from '@windeath44/core/notifications'
import { useContextMenu } from '@windeath44/core/context-menu'
import { useKernel } from '@windeath44/core/react'
import { Taskbar } from './apps/Taskbar'
import type { MenuItem } from './apps/Taskbar'
import { MyComputer } from './apps/MyComputer'

function WindowRenderer() {
  const { windows } = useWindowManager()
  return (
    <>
      {windows.map((win) => (
        <Window key={win.id} window={win} />
      ))}
    </>
  )
}

function NotificationToasts() {
  const { notifications, dismiss } = useNotifications()
  if (notifications.length === 0) return null

  return (
    <div className="toast-stack">
      {notifications.map((n) => (
        <div key={n.id} className="toast">
          <span className="toast-icon">
            {n.type === 'success' ? '✅' : n.type === 'error' ? '❌' : n.type === 'warning' ? '⚠️' : 'ℹ️'}
          </span>
          <div className="toast-body">
            <div className="toast-title">{n.title}</div>
            {n.body && <div className="toast-desc">{n.body}</div>}
          </div>
          <button onClick={() => dismiss(n.id)} className="toast-close">✕</button>
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const { open: openWindow } = useWindowManager()
  const { show: showNotification } = useNotifications()
  const { show: showContextMenu } = useContextMenu()
  const kernel = useKernel()

  function openMyComputer() {
    const proc = kernel.spawn({
      name: 'my-computer',
      kind: 'app',
      parentPid: kernel.initProcess.pid,
      metadata: { displayName: '내 컴퓨터', version: '1.0.0', packageId: 'app.my-computer' },
    })

    openWindow({
      pid: proc.pid,
      title: '내 컴퓨터',
      icon: '/assets/apps/my-computer.svg',
      initialSize: { width: 800, height: 563 },
      initialPosition: { x: 100, y: 60 },
      children: <MyComputer />,
    })
  }

  function handleDesktopContextMenu(e: React.MouseEvent) {
    e.preventDefault()
    showContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'open-my-computer', type: 'action', label: '내 컴퓨터', onClick: openMyComputer },
        { id: 'sep1', type: 'separator' },
        {
          id: 'notify',
          type: 'action',
          label: '알림 보내기',
          onClick: () =>
            showNotification({
              type: 'info',
              title: 'Hello!',
              body: 'windeath44 알림입니다.',
              duration: 4000,
            }),
        },
      ],
    })
  }

  function handleStartMenuItem(item: MenuItem) {
    if (item.id === 'my-computer') {
      openMyComputer()
    }
  }

  return (
    <Desktop
      wallpaper="url('/assets/system/wallpaper.svg') center / cover no-repeat, #2e2e2e"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div className="desktop-surface">
        {/* Windows are position:fixed, scoped to this surface via transform:translateZ(0) */}
        <WindowRenderer />

        {/* Context-menu catch layer */}
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 0 }}
          onContextMenu={handleDesktopContextMenu}
        />

        {/* Desktop icon: 내 컴퓨터 */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
            userSelect: 'none',
            zIndex: 1,
          }}
          onDoubleClick={openMyComputer}
        >
          <div className="desktop-icon">
            <img src="/assets/apps/my-computer.svg" alt="" width={28} height={28} draggable={false} />
          </div>
          <span className="desktop-icon-label">내 컴퓨터</span>
        </div>

        <NotificationToasts />

        <Taskbar onMenuItemClick={handleStartMenuItem} />
      </div>
    </Desktop>
  )
}
