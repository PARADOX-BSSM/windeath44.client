import { useAsync, type AsyncState } from '../../../services/useAsync';
import { fetchMemorialPullRequests, type MemorialPullRequestData } from '../../../services/api/memorial';
import { loadMemorialDetail, type MemorialDetail } from '../api';
import type { MemorialContext } from './context';

export interface DetailModel {
  state: AsyncState<MemorialDetail>;
  isChief: boolean;
  /** 상주에게만 알려주는, 확인을 기다리는 수정 요청 수 */
  pendingCount: number;
  openBow: () => void;
  goEdit: () => void;
  goHistory: () => void;
  goRequests: () => void;
}

export function useDetail({ nav, session, revision, openWindow, requireLogin }: MemorialContext): DetailModel {
  const { view, memorialId } = nav.location;
  const state = useAsync(
    () => loadMemorialDetail(memorialId ?? 0),
    memorialId === undefined ? null : String(memorialId),
    '추모관 정보를 가져오지 못했습니다.',
    revision,
  );
  const userId = session.user?.userId;
  const isChief = userId !== undefined && (state.data?.memorial.chiefs.includes(userId) ?? false);

  const pending = useAsync(
    async () => {
      const { data }: { data: MemorialPullRequestData[] } = await fetchMemorialPullRequests(memorialId ?? 0);
      return data.filter((pr) => pr.state === 'PENDING').length;
    },
    view === 'viewer' && isChief ? String(memorialId) : null,
    '',
    revision,
  );

  return {
    state,
    isChief,
    pendingCount: pending.data ?? 0,
    openBow: () => openWindow('절 하기', { view: 'bow', memorialId }),
    goEdit: () => { if (requireLogin()) nav.go({ view: 'commit', memorialId }); },
    goHistory: () => nav.go({ view: 'history', memorialId }),
    goRequests: () => nav.go({ view: 'requests', memorialId }),
  };
}
