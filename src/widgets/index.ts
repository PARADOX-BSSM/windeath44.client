import { defaultRegistry } from '@windeath44/core/pdui'
import { Input } from './Input'
import { Select } from './Select'
import { Button } from './Button'
import { WindowFrame } from './WindowFrame'
import { WindowChrome } from './WindowChrome'
import { Label } from './Label'
import { IconGridItem } from './IconGridItem'
import { PostItem } from './PostItem'
import { ProfileCard } from './ProfileCard'
import { SunkenPanel } from './SunkenPanel'
import { SectionTitle } from './SectionTitle'
import { ScrollBox } from './ScrollBox'

export { tokens } from './tokens'
export { Input } from './Input'
export { Select } from './Select'
export { Button } from './Button'
export { WindowFrame } from './WindowFrame'
export { WindowChrome } from './WindowChrome'
export { Label } from './Label'
export { IconGridItem } from './IconGridItem'
export { PostItem } from './PostItem'
export { ProfileCard } from './ProfileCard'
export { SunkenPanel } from './SunkenPanel'
export { SectionTitle } from './SectionTitle'
export { ScrollBox } from './ScrollBox'
export { ChevronDown, CloseIcon, MinimizeIcon, MaximizeIcon } from './icons'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComp = React.ComponentType<any>

export function registerCustomWidgets() {
  defaultRegistry.register('Input', Input as AnyComp)
  defaultRegistry.register('Select', Select as AnyComp)
  defaultRegistry.register('Button', Button as AnyComp)
  defaultRegistry.register('WindowFrame', WindowFrame as AnyComp)
  defaultRegistry.register('WindowChrome', WindowChrome as AnyComp)
  defaultRegistry.register('Label', Label as AnyComp)
  defaultRegistry.register('IconGridItem', IconGridItem as AnyComp)
  defaultRegistry.register('PostItem', PostItem as AnyComp)
  defaultRegistry.register('ProfileCard', ProfileCard as AnyComp)
  defaultRegistry.register('SunkenPanel', SunkenPanel as AnyComp)
  defaultRegistry.register('SectionTitle', SectionTitle as AnyComp)
  defaultRegistry.register('ScrollBox', ScrollBox as AnyComp)
}

import type React from 'react'
