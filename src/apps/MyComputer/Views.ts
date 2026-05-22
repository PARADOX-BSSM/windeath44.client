import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';
import mainPage from './Pages/main.pdui.json';

export type MyComputerView = 'main';

const p = (src: unknown) => PduiParser.parse(JSON.stringify(src));

export const myComputerViewConfig: ViewManagerConfig<MyComputerView> = {
  views: [
    { name: 'main', pduiDocument: p(mainPage) },
  ],
  initialView: 'main',
};
