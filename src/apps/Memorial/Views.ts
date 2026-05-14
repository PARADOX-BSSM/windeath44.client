import { PduiParser } from '@windeath44/core/pdui';

type View =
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

const mkView = (children: unknown[]) =>
  PduiParser.parse(
    JSON.stringify({
      version: 1,
      meta: { title: 'Memorial' },
      root: {
        type: 'MemorialContainer',
        children: [
          { type: 'MemorialPinkBar' },
          { type: 'MemorialScrollView', children },
        ],
      },
    }),
  );

const mkMenuView = () =>
  PduiParser.parse(
    JSON.stringify({
      version: 1,
      meta: { title: 'Memorial' },
      root: {
        type: 'MemorialContainer',
        children: [
          { type: 'MemorialMenuHeader' },
          { type: 'MemorialMenuBody' },
          { type: 'MemorialErrorMsg' },
          { type: 'MemorialMenuFooter' },
        ],
      },
    }),
  );

const mkSearchView = () =>
  PduiParser.parse(
    JSON.stringify({
      version: 1,
      meta: { title: 'Memorial' },
      root: {
        type: 'MemorialSearchScreen',
      },
    }),
  );

const mkFlatView = (children: unknown[]) =>
  PduiParser.parse(
    JSON.stringify({
      version: 1,
      meta: { title: 'Memorial' },
      root: {
        type: 'MemorialContainer',
        children,
      },
    }),
  );

export const viewDocs: Record<View, ReturnType<typeof PduiParser.parse>> = {
  menu: mkMenuView(),

  search: mkSearchView(),

  viewer: mkView([
    { type: 'MemorialViewerHeader' },
    { type: 'MemorialProfileSection' },
    { type: 'MemorialArticleSection' },
    { type: 'MemorialCommentSection' },
  ]),

  apply: mkView([
    { type: 'MemorialApplyForm' },
  ]),

  preview: mkView([
    { type: 'MemorialViewerHeader' },
    { type: 'MemorialProfileSection' },
    { type: 'MemorialArticleSection' },
  ]),

  commit: mkView([
    { type: 'MemorialCommitForm' },
  ]),

  history: mkView([
    { type: 'MemorialViewerHeader' },
    { type: 'MemorialHistoryList' },
  ]),

  chief: mkView([
    { type: 'MemorialPRList' },
  ]),

  prManager: mkView([
    { type: 'MemorialPRList' },
  ]),

  prDetail: mkView([
    { type: 'MemorialPRDetail' },
  ]),

  prPreview: mkView([
    { type: 'MemorialViewerHeader' },
    { type: 'MemorialProfileSection' },
    { type: 'MemorialArticleSection' },
  ]),

  conflictResolve: mkView([
    { type: 'MemorialConflictEditor' },
  ]),

  bow: mkView([
    { type: 'MemorialBowSection' },
  ]),

  applicationList: mkFlatView([
    { type: 'MemorialApplicationList' },
  ]),

  applicationViewer: mkView([
    { type: 'MemorialApplicationViewer' },
  ]),

  applicationEdit: mkView([
    { type: 'MemorialCommitForm' },
  ]),

  loading: mkView([
    { type: 'MemorialLoading' },
  ]),
};

export type { View };
