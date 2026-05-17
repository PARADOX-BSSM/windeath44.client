import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';

import menuPage from './Pages/menu.pdui.json';
import searchPage from './Pages/search.pdui.json';
import viewerPage from './Pages/viewer.pdui.json';
import applyPage from './Pages/apply.pdui.json';
import previewPage from './Pages/preview.pdui.json';
import commitPage from './Pages/commit.pdui.json';
import historyPage from './Pages/history.pdui.json';
import chiefPage from './Pages/chief.pdui.json';
import prManagerPage from './Pages/prManager.pdui.json';
import prDetailPage from './Pages/prDetail.pdui.json';
import prPreviewPage from './Pages/prPreview.pdui.json';
import conflictResolvePage from './Pages/conflictResolve.pdui.json';
import bowPage from './Pages/bow.pdui.json';
import applicationListPage from './Pages/applicationList.pdui.json';
import applicationViewerPage from './Pages/applicationViewer.pdui.json';
import applicationEditPage from './Pages/applicationEdit.pdui.json';
import loadingPage from './Pages/loading.pdui.json';

export type MemorialView =
  | 'menu'
  | 'viewer'
  | 'search'
  | 'apply'
  | 'preview'
  | 'commit'
  | 'history'
  | 'chief'
  | 'prManager'
  | 'prDetail'
  | 'prPreview'
  | 'conflictResolve'
  | 'bow'
  | 'applicationList'
  | 'applicationViewer'
  | 'applicationEdit'
  | 'loading';

const p = (src: any) => PduiParser.parse(JSON.stringify(src));

export const memorialViewConfig: ViewManagerConfig<MemorialView> = {
  views: [
    { name: 'menu', pduiDocument: p(menuPage) },
    { name: 'viewer', pduiDocument: p(viewerPage) },
    { name: 'search', pduiDocument: p(searchPage) },
    { name: 'apply', pduiDocument: p(applyPage) },
    { name: 'preview', pduiDocument: p(previewPage) },
    { name: 'commit', pduiDocument: p(commitPage) },
    { name: 'history', pduiDocument: p(historyPage) },
    { name: 'chief', pduiDocument: p(chiefPage) },
    { name: 'prManager', pduiDocument: p(prManagerPage) },
    { name: 'prDetail', pduiDocument: p(prDetailPage) },
    { name: 'prPreview', pduiDocument: p(prPreviewPage) },
    { name: 'conflictResolve', pduiDocument: p(conflictResolvePage) },
    { name: 'bow', pduiDocument: p(bowPage) },
    { name: 'applicationList', pduiDocument: p(applicationListPage) },
    { name: 'applicationViewer', pduiDocument: p(applicationViewerPage) },
    { name: 'applicationEdit', pduiDocument: p(applicationEditPage) },
    { name: 'loading', pduiDocument: p(loadingPage) },
  ],
  initialView: 'menu',
};

// Keep viewDocs for backward compatibility during migration
export const viewDocs: Record<MemorialView, ReturnType<typeof PduiParser.parse>> = {
  menu: p(menuPage),
  search: p(searchPage),
  viewer: p(viewerPage),
  apply: p(applyPage),
  preview: p(previewPage),
  commit: p(commitPage),
  history: p(historyPage),
  chief: p(chiefPage),
  prManager: p(prManagerPage),
  prDetail: p(prDetailPage),
  prPreview: p(prPreviewPage),
  conflictResolve: p(conflictResolvePage),
  bow: p(bowPage),
  applicationList: p(applicationListPage),
  applicationViewer: p(applicationViewerPage),
  applicationEdit: p(applicationEditPage),
  loading: p(loadingPage),
};
