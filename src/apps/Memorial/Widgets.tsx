import { defaultRegistry } from '@windeath44/core/pdui';
import type React from 'react';

// --- Base ---
export { MemorialTitle, MemorialPinkBar, MemorialContainer, MemorialScrollView } from './widgets/base';
import { MemorialTitle, MemorialPinkBar, MemorialContainer, MemorialScrollView } from './widgets/base';

// --- Menu ---
export { MemorialMenuHeader, MemorialMenuBody, MemorialMenuFooter } from './widgets/menu';
import { MemorialMenuHeader, MemorialMenuBody, MemorialMenuFooter } from './widgets/menu';

// --- Search ---
export { MemorialSearchScreen } from './widgets/search';
import { MemorialSearchScreen } from './widgets/search';

// --- Viewer ---
export { MemorialViewerHeader, MemorialProfileSection, MemorialArticleSection, MemorialCommentSection } from './widgets/viewer';
import { MemorialViewerHeader, MemorialProfileSection, MemorialArticleSection, MemorialCommentSection } from './widgets/viewer';

// --- Apply ---
export { MemorialApplyForm } from './widgets/apply';
import { MemorialApplyForm } from './widgets/apply';

// --- Commit ---
export { MemorialCommitForm } from './widgets/commit';
import { MemorialCommitForm } from './widgets/commit';

// --- History ---
export { MemorialHistoryList } from './widgets/history';
import { MemorialHistoryList } from './widgets/history';

// --- PR ---
export { MemorialPRList, MemorialPRDetail } from './widgets/pr';
import { MemorialPRList, MemorialPRDetail } from './widgets/pr';

// --- Conflict ---
export { MemorialConflictEditor } from './widgets/conflict';
import { MemorialConflictEditor } from './widgets/conflict';

// --- Bow ---
export { MemorialBowSection } from './widgets/bow';
import { MemorialBowSection } from './widgets/bow';

// --- Application ---
export { MemorialApplicationList, MemorialApplicationViewer } from './widgets/application';
import { MemorialApplicationList, MemorialApplicationViewer } from './widgets/application';

// --- Misc ---
export { MemorialTabBar, MemorialLoading, MemorialErrorMsg } from './widgets/misc';
import { MemorialTabBar, MemorialLoading, MemorialErrorMsg } from './widgets/misc';

// --- PDUI registry ---
defaultRegistry.register('MemorialTitle', MemorialTitle as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialPinkBar', MemorialPinkBar as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialContainer', MemorialContainer as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialScrollView', MemorialScrollView as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialMenuHeader', MemorialMenuHeader as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialMenuBody', MemorialMenuBody as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialMenuFooter', MemorialMenuFooter as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialSearchScreen', MemorialSearchScreen as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialViewerHeader', MemorialViewerHeader as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialProfileSection', MemorialProfileSection as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialArticleSection', MemorialArticleSection as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialCommentSection', MemorialCommentSection as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialApplyForm', MemorialApplyForm as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialCommitForm', MemorialCommitForm as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialHistoryList', MemorialHistoryList as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialPRList', MemorialPRList as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialPRDetail', MemorialPRDetail as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialConflictEditor', MemorialConflictEditor as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialBowSection', MemorialBowSection as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialApplicationList', MemorialApplicationList as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialApplicationViewer', MemorialApplicationViewer as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialTabBar', MemorialTabBar as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialLoading', MemorialLoading as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('MemorialErrorMsg', MemorialErrorMsg as React.ComponentType<Record<string, unknown>>);
