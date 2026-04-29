import { useEffect, useState } from 'react'
import { useWindowManager } from '@windeath44/core/window'

function Clock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
}

export function Taskbar() {
  const { windows, restore, focus } = useWindowManager()

  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: 40 }}>
      <div style={{ display: 'flex', gap: 4 }}>
        {windows.map((win) => (
          <button
            key={win.id}
            onClick={() => {
              if (win.status === 'minimized') restore(win.id)
              else focus(win.id)
            }}
          >
            {win.title}
          </button>
        ))}
      </div>
      <Clock />
    </div>
  )
}