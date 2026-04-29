import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { KernelProvider } from '@windeath44/core/react'
import { ThemeProvider } from '@windeath44/core/theme'
import { WindowManagerProvider } from '@windeath44/core/window'
import { NotificationProvider } from '@windeath44/core/notifications'
import { ContextMenuProvider } from '@windeath44/core/context-menu'
import { AppRegistryProvider } from '@windeath44/core/app-registry'
import { shellFeature } from '@windeath44/core/shell'
import { navigationFeature } from '@windeath44/core/router'
import { AppRegistry } from '@windeath44/core/app-registry'
import App from './App'

const registry = new AppRegistry()

const root = document.getElementById('root')!

createRoot(root).render(
  <StrictMode>
    <KernelProvider config={{ features: [shellFeature, navigationFeature({ registry })] }}>
      <ThemeProvider defaultTheme="dark">
        <AppRegistryProvider registry={registry}>
          <WindowManagerProvider>
            <NotificationProvider>
              <ContextMenuProvider>
                <App />
              </ContextMenuProvider>
            </NotificationProvider>
          </WindowManagerProvider>
        </AppRegistryProvider>
      </ThemeProvider>
    </KernelProvider>
  </StrictMode>,
)