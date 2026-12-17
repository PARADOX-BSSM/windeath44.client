import type { ComponentType } from 'react';
import { defaultRegistry } from '@windeath44/core/pdui';
import * as applications from './Widgets/Applications';
import * as bow from './Widgets/Bow';
import * as comments from './Widgets/Comments';
import { MemorialContainer, MemorialNavBar, MemorialScrollView } from './Widgets/Common';
import * as documents from './Widgets/Documents';
import * as menu from './Widgets/Menu';
import * as search from './Widgets/Search';
import * as viewer from './Widgets/Viewer';

const widgets = {
  MemorialContainer, MemorialNavBar, MemorialScrollView,
  ...menu, ...search, ...viewer, ...comments, ...bow, ...documents, ...applications,
};

Object.entries(widgets).forEach(([name, widget]) => {
  defaultRegistry.register(name, widget as ComponentType<Record<string, unknown>>);
});
