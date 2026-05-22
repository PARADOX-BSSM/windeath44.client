import { defaultRegistry } from '@windeath44/core/pdui';
import type React from 'react';

// --- Base ---
export { MemorialTitle, MemorialPinkBar, MemorialContainer, MemorialScrollView } from './Widgets/Base';
import { MemorialTitle, MemorialPinkBar, MemorialContainer, MemorialScrollView } from './Widgets/Base';

// --- Menu ---
export { MemorialMenuHeader, MemorialMenuBody, MemorialMenuFooter } from './Widgets/Menu';
import { MemorialMenuHeader, MemorialMenuBody, MemorialMenuFooter } from './Widgets/Menu';

// --- Search ---
export { MemorialSearchScreen } from './Widgets/Search';
import { MemorialSearchScreen } from './Widgets/Search';

// --- Viewer ---
export { MemorialViewerHeader, MemorialProfileSection, MemorialArticleSection, MemorialCommentSection } from './Widgets/Viewer';
import { MemorialViewerHeader, MemorialProfileSection, MemorialArticleSection, MemorialCommentSection } from './Widgets/Viewer';

// --- Apply ---
export { MemorialApplyForm } from './Widgets/Apply';
import { MemorialApplyForm } from './Widgets/Apply';

// --- Commit ---
export { MemorialCommitForm } from './Widgets/Commit';
import { MemorialCommitForm } from './Widgets/Commit';

// --- History ---
export { MemorialHistoryList } from './Widgets/History';
import { MemorialHistoryList } from './Widgets/History';

// --- PR ---
export { MemorialPRList, MemorialPRDetail } from './Widgets/PR';
import { MemorialPRList, MemorialPRDetail } from './Widgets/PR';

// --- Conflict ---
export { MemorialConflictEditor } from './Widgets/Conflict';
import { MemorialConflictEditor } from './Widgets/Conflict';

// --- Bow ---
export { MemorialBowSection } from './Widgets/Bow';
import { MemorialBowSection } from './Widgets/Bow';

// --- Application ---
export { MemorialApplicationList, MemorialApplicationViewer } from './Widgets/Application';
import { MemorialApplicationList, MemorialApplicationViewer } from './Widgets/Application';

// --- Misc ---
export { MemorialTabBar, MemorialLoading, MemorialErrorMsg } from './Widgets/Misc';
import { MemorialTabBar, MemorialLoading, MemorialErrorMsg } from './Widgets/Misc';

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
