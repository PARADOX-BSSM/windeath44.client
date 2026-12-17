import { useTaskbarScript } from './Script';
import { Icon, Clock, ShutdownScreen, TrayNotifications, StartMenu, DesktopSwitcher } from './Widgets';
import type { MenuItem } from './Widgets';

export type { MenuItem };

export const appManifest = {
  id: 'app.taskbar',
  name: 'Taskbar',
  displayName: '작업표시줄',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'shell' as const,
  shellRole: 'taskbar',
  priority: 'critical' as const,
  autoStart: true,
  dependencies: ['app.discover', 'service.authorization'],
  get component() { return TaskbarApp; },
};

interface TaskbarAppProps {
  pid: number;
  menuItems?: MenuItem[];
  onMenuItemClick?: (item: MenuItem) => void;
}

export function TaskbarApp({ pid: _pid, menuItems: propMenuItems, onMenuItemClick }: TaskbarAppProps) {
  const {
    visibleWindows, focusedId, restore, focus, minimize, startOpen, setStartOpen, closeStart,
    isLoggedIn, userLabel, toggleAuth, shutdown, isShutdown, desktopSwitcher,
  } = useTaskbarScript();

  if (isShutdown) return <ShutdownScreen />;

  return (
    <div className="taskbar">
      {startOpen && (
        <StartMenu
          items={propMenuItems ?? []}
          isLoggedIn={isLoggedIn}
          userLabel={userLabel}
          onItemClick={(item) => onMenuItemClick?.(item)}
          onAuth={toggleAuth}
          onShutdown={shutdown}
          onClose={closeStart}
        />
      )}

      <button
        className={`taskbar-start${startOpen ? ' active' : ''}`}
        onClick={() => setStartOpen(!startOpen)}
      >
        <img
          className="taskbar-start-img"
          src="/assets/system/Start.svg"
          alt="시작"
          draggable={false}
        />
      </button>

      <DesktopSwitcher {...desktopSwitcher} />

      <div className="taskbar-tabs">
        {visibleWindows.map((win) => (
          <button
            key={win.id}
            title={win.title}
            className={`taskbar-tab ${win.status === 'minimized' ? 'minimized' : ''} ${focusedId === win.id ? 'active' : ''}`}
            onClick={() => {
              if (win.status === 'minimized') restore(win.id);
              else if (focusedId === win.id) minimize(win.id);
              else focus(win.id);
            }}
          >
            <div className="taskbar-tab-icon">
              <Icon src={win.icon ?? '/assets/apps/black_stone.svg'} size={20} />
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
  );
}
