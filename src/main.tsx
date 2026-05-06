import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { KernelProvider } from '@windeath44/core/react'
import { ThemeProvider } from '@windeath44/core/theme'
import { WindowManagerProvider } from '@windeath44/core/window'
import { NotificationProvider } from '@windeath44/core/notifications'
import { ContextMenuProvider } from '@windeath44/core/context-menu'
import { shellFeature, ScaleProvider } from '@windeath44/core/shell'
import { DragDropProvider } from '@windeath44/core/drag-drop'
import { BootLoader } from './boot/BootLoader'
import './index.css'

const root = document.getElementById('root')!

createRoot(root).render(
  <StrictMode>
    <KernelProvider config={{ features: [shellFeature] }}>
      <ThemeProvider defaultTheme="dark">
        <WindowManagerProvider>
          <ScaleProvider>
            <NotificationProvider>
              <ContextMenuProvider>
                <DragDropProvider>
                  <BootLoader />
                </DragDropProvider>
              </ContextMenuProvider>
            </NotificationProvider>
          </ScaleProvider>
        </WindowManagerProvider>
      </ThemeProvider>
    </KernelProvider>
  </StrictMode>,
)
