import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';

// --- Menu window pages (used by MemorialMenu in index.tsx) ---
import menuPage from './Pages/menu.pdui.json';

// --- Sub-window pages (used by MemorialSubWindow in SubWindow.tsx) ---
import searchPage from './Pages/sub/search.pdui.json';
import viewerPage from './Pages/sub/viewer.pdui.json';
import applyPage from './Pages/sub/apply.pdui.json';
import previewPage from './Pages/sub/preview.pdui.json';
import commitPage from './Pages/sub/commit.pdui.json';
import historyPage from './Pages/sub/history.pdui.json';
import chiefPage from './Pages/sub/chief.pdui.json';
import prManagerPage from './Pages/sub/prManager.pdui.json';
import prDetailPage from './Pages/sub/prDetail.pdui.json';
import prPreviewPage from './Pages/sub/prPreview.pdui.json';
import conflictResolvePage from './Pages/sub/conflictResolve.pdui.json';
import bowPage from './Pages/sub/bow.pdui.json';
import applicationListPage from './Pages/sub/applicationList.pdui.json';
import applicationViewerPage from './Pages/sub/applicationViewer.pdui.json';
import applicationEditPage from './Pages/sub/applicationEdit.pdui.json';
import loadingPage from './Pages/sub/loading.pdui.json';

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

const p = (src: unknown) => PduiParser.parse(JSON.stringify(src));

/** Menu window — only the menu view. Used by MemorialMenu (index.tsx). */
export const menuViewConfig: ViewManagerConfig<'menu'> = {
  views: [
    { name: 'menu', pduiDocument: p(menuPage) },
  ],
  initialView: 'menu',
};

/** Sub-window — all content views. Used by MemorialSubWindow (SubWindow.tsx). */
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
