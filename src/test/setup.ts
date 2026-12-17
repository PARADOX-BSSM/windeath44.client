import '@testing-library/jest-dom'

// Node 25부터 Node가 자체 localStorage·sessionStorage 전역을 가진다. (저장 파일을 지정하지 않으면 undefined)
// vitest는 전역에 이미 있는 이름을 jsdom 값으로 바꾸지 않으므로, jsdom의 저장소를 직접 연결한다.
interface JsdomGlobal {
  jsdom?: { window: Pick<Window, 'localStorage' | 'sessionStorage'> }
}

const dom = (globalThis as JsdomGlobal).jsdom
if (dom) {
  for (const key of ['localStorage', 'sessionStorage'] as const) {
    Object.defineProperty(globalThis, key, { configurable: true, get: () => dom.window[key] })
  }
}
