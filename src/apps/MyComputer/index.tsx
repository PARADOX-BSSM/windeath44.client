import { useMemo, useEffect } from 'react'
import { PduiParser, PduiRenderer, defaultRegistry } from '@windeath44/core/pdui'
import myComputerDoc from './MyComputer.pdui.json'
import { registerCustomWidgets } from '../../widgets'

registerCustomWidgets()

export const appManifest = {
  id: 'app.my-computer',
  name: 'MyComputer',
  displayName: '내 컴퓨터',
  version: '1.0.0',
  kind: 'app' as const,
  singleton: true,
  icon: '/assets/apps/my-computer.svg',
  autoStart: false,
  showOnDesktop: true,
  showInMenu: true,
  windowSize: { width: 800, height: 562 },
  windowPosition: { x: 100, y: 60 },
  get component() { return MyComputer; },
};

export function MyComputer() {
  const doc = useMemo(() => PduiParser.parse(JSON.stringify(myComputerDoc)), [])
  return <PduiRenderer document={doc} registry={defaultRegistry} />
}
