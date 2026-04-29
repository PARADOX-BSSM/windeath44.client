import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { SSRProvider, readStateFromWindow } from '@windeath44/core/ssr'
import App from './App'

const payload = readStateFromWindow() ?? { version: 1 }

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <SSRProvider payload={payload}>
      <App />
    </SSRProvider>
  </StrictMode>,
)