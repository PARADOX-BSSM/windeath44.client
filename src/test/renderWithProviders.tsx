import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { KernelProvider } from '@windeath44/core/react'
import { WindowManagerProvider } from '@windeath44/core/window'

export function renderWithProviders(ui: ReactElement) {
  return render(
    <KernelProvider config={{ features: [] }}>
      <WindowManagerProvider>{ui}</WindowManagerProvider>
    </KernelProvider>,
  )
}