import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import AppRoot from './boot/BootLoader'
import './index.css'

const root = document.getElementById('root')!

createRoot(root).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)
