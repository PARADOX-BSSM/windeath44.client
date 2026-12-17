import { postMemorialCommit, postMemorialPullRequest } from '../../../services/api/memorial';
import type { MemorialContext } from './context';
import type { DetailModel } from './useDetail';
import { useDraft } from './useDraft';
import { useSubmit } from './useSubmit';

export interface CommitModel {
  ready: boolean;
  content: string;
  setContent: (content: string) => void;
  canSubmit: boolean;
  busy: boolean;
  submit: () => void;
}

export function useCommit({ nav, session, dialog, notifyChanged }: MemorialContext, detail: DetailModel): CommitModel {
  const { view, memorialId } = nav.location;
  const draft = useDraft(view === 'commit', detail.state.data?.memorial.content);
  const { busy, submit } = useSubmit(dialog);

  return {
    ready: draft.ready,
    content: draft.value,
    setContent: draft.setValue,
    canSubmit: draft.changed && draft.value.trim() !== '' && !busy,
    busy,
    submit: async () => {
      const userId = session.user?.userId;
      if (memorialId === undefined || !userId) return;
      const ok = await submit(async () => {
        const { data: memorialCommitId }: { data: number } =
          await postMemorialCommit({ memorialId, content: draft.value, userId });
        await postMemorialPullRequest({ memorialCommitId });
      }, '수정 요청을 보내지 못했습니다.');
      if (!ok) return;
      notifyChanged();
      nav.back();
      dialog.alert(detail.isChief
        ? '수정 요청을 보냈습니다.\n상주이시므로 「수정 요청」에서 바로 확인하고 병합할 수 있습니다.'
        : '수정 요청을 보냈습니다.\n상주가 확인하면 문서에 반영됩니다.');
    },
  };
}
