import { useMemo } from 'react';
import { usePduiData, type HandlerRegistry } from '@windeath44/core/pdui';
import { useApplications, type ApplicationsModel } from './hooks/useApplications';
import { useApply, type ApplyModel } from './hooks/useApply';
import { useBow, type BowModel } from './hooks/useBow';
import { useChief, type ChiefModel } from './hooks/useChief';
import { useComments, type CommentsModel } from './hooks/useComments';
import { useCommit, type CommitModel } from './hooks/useCommit';
import { useMemorialContext, type MemorialContext } from './hooks/context';
import { useDetail, type DetailModel } from './hooks/useDetail';
import { useMenu, type MenuModel } from './hooks/useMenu';
import { usePullRequests, type PullRequestsModel } from './hooks/usePullRequests';
import { useSearch, type SearchModel } from './hooks/useSearch';
import type { MemorialLocation } from './Views';

interface MemorialModels {
  context: MemorialContext;
  menu: MenuModel;
  search: SearchModel;
  detail: DetailModel;
  comments: CommentsModel;
  bow: BowModel;
  commit: CommitModel;
  pullRequests: PullRequestsModel;
  chief: ChiefModel;
  apply: ApplyModel;
  applications: ApplicationsModel;
}

/** 기능마다 훅을 나누고 여기서 모은다. 각 훅은 자기 화면이 열려 있을 때만 데이터를 불러온다. */
export function useMemorialScript(initial: MemorialLocation) {
  const context = useMemorialContext(initial);
  const detail = useDetail(context);
  const models: MemorialModels = {
    context,
    menu: useMenu(context),
    search: useSearch(context),
    detail,
    comments: useComments(context),
    bow: useBow(context, detail.state.data),
    commit: useCommit(context, detail),
    pullRequests: usePullRequests(context, detail),
    chief: useChief(context),
    apply: useApply(context),
    applications: useApplications(context),
  };

  const { back } = context.nav;
  const handlers = useMemo<HandlerRegistry>(() => ({ back }), [back]);
  return { handlers, data: { ...models } };
}

/** 위젯에서 필요한 모델만 타입과 함께 꺼낸다. */
export function useMemorialModel<K extends keyof MemorialModels>(key: K): MemorialModels[K] {
  return usePduiData()[key] as MemorialModels[K];
}
