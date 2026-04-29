import { useWindowManager, Window } from '@windeath44/core/window'
import { Desktop } from '@windeath44/core/shell'
import { Taskbar } from './Taskbar'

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

export default function App() {
  return (
    <>
      <Desktop>
        <WindowRenderer />
      </Desktop>
      <Taskbar />
    </>
  )
}