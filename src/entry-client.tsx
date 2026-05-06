import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { SSRProvider, readStateFromWindow } from '@windeath44/core/ssr'
import AppRoot from './boot/BootLoader'

const payload = readStateFromWindow() ?? { version: 1 }

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <SSRProvider payload={payload}>
      <AppRoot />
    </SSRProvider>
  </StrictMode>,
)