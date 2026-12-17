import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';
import menuPage from './Pages/menu.pdui.json';
import searchPage from './Pages/search.pdui.json';
import viewerPage from './Pages/viewer.pdui.json';
import bowPage from './Pages/bow.pdui.json';
import commitPage from './Pages/commit.pdui.json';
import historyPage from './Pages/history.pdui.json';
import revisionPage from './Pages/revision.pdui.json';
import chiefPage from './Pages/chief.pdui.json';
import requestsPage from './Pages/requests.pdui.json';
import requestPage from './Pages/request.pdui.json';
import conflictPage from './Pages/conflict.pdui.json';
import applyPage from './Pages/apply.pdui.json';
import applicationsPage from './Pages/applications.pdui.json';
import applicationPage from './Pages/application.pdui.json';

const pages = {
  menu: menuPage,
  search: searchPage,
  viewer: viewerPage,
  bow: bowPage,
  commit: commitPage,
  history: historyPage,
  revision: revisionPage,
  chief: chiefPage,
  requests: requestsPage,
  request: requestPage,
  conflict: conflictPage,
  apply: applyPage,
  applications: applicationsPage,
  application: applicationPage,
};

export type MemorialView = keyof typeof pages;

const VIEW_NAMES = Object.keys(pages) as MemorialView[];

export const memorialViewConfig: ViewManagerConfig<MemorialView> = {
  views: VIEW_NAMES.map((name) => ({ name, pduiDocument: PduiParser.parse(JSON.stringify(pages[name])) })),
  initialView: 'menu',
};

/** 추모관 창 안에서의 현재 위치 */
export interface MemorialLocation {
  view: MemorialView;
  memorialId?: number;
  pullRequestId?: number;
  applicationId?: number;
}

/** 다른 앱이 `app:launch`로 넘긴 값을 확인한다. 알 수 없는 값이면 메뉴를 연다. */
export function parseLaunchArgs(args: Record<string, unknown> | undefined): MemorialLocation {
  const view = VIEW_NAMES.find((name) => name === args?.view);
  if (!view) return { view: 'menu' };
  const id = (key: string) => {
    const value = args?.[key];
    return typeof value === 'number' ? value : undefined;
  };
  return { view, memorialId: id('memorialId'), pullRequestId: id('pullRequestId'), applicationId: id('applicationId') };
}
