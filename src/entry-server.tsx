import { renderToString } from 'react-dom/server'
import { SSRProvider, injectStateScript, resolveSSRApp } from '@windeath44/core/ssr'
import type { HydrationPayload } from '@windeath44/core/ssr'
import { AppRegistry } from '@windeath44/core/app-registry'
import AppRoot from './boot/BootLoader'
import { MyComputer } from './apps/MyComputer'
import type { AppManifest } from '@windeath44/core/app-registry'

const registry = new AppRegistry()

const appMap: Record<string, React.ComponentType> = {
  'my-computer': MyComputer,
}

export interface RenderResult {
  html: string
  headScripts: string
}

export function render(payload: HydrationPayload = { version: 1 }, url: string = '/'): RenderResult {
  const { manifest } = resolveSSRApp({ registry, url })

  let content: React.ReactNode

  if (manifest && appMap[manifest.name]) {
    const AppComponent = appMap[manifest.name]
    content = <AppComponent />
  } else {
    content = <AppRoot />
  }

  const html = renderToString(
    <SSRProvider payload={payload}>
      {content}
    </SSRProvider>,
  )

  return { html, headScripts: injectStateScript(payload) }
}