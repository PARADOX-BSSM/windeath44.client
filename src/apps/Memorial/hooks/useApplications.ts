import { useEffect, useState } from 'react';
import { fetchCharactersWithAnime, type AnimeData, type CharacterData } from '../../../services/api/anime';
import {
  approveMemorialApplication, deleteMemorialApplication, fetchMemorialApplication, fetchMemorialApplications,
  fetchMyMemorialApplications, likeMemorialApplication, rejectMemorialApplication, unlikeMemorialApplication,
  updateMemorialApplication, type MemorialApplicationData,
} from '../../../services/api/memorial/application';
import type { UserData } from '../../../services/api/user';
import { useAsync, type AsyncState } from '../../../services/useAsync';
import { loadUserNames } from '../api';
import type { MemorialContext } from './context';
import { useDraft } from './useDraft';
import { useSubmit } from './useSubmit';

const PAGE_SIZE = 10;

export const APPLICATION_TABS = [
  { label: '심사 중', code: 3 },
  { label: '승인됨', code: 1 },
  { label: '거절됨', code: 2 },
  { label: '내 신청', code: null },
] as const;

export interface ApplicationItem extends MemorialApplicationData {
  applicant?: UserData;
  character?: CharacterData;
  anime?: AnimeData;
}

export interface ApplicationsModel {
  tab: number;
  setTab: (tab: number) => void;
  list: AsyncState<{ items: ApplicationItem[]; hasNext: boolean }>;
  loadMore: () => void;
  open: (item: ApplicationItem) => void;
  toggleLike: (item: ApplicationItem) => void;
  detail: AsyncState<ApplicationItem>;
  canReview: boolean;
  canEdit: boolean;
  busy: boolean;
  approve: () => void;
  rejecting: boolean;
  setRejecting: (rejecting: boolean) => void;
  rejectReason: string;
  setRejectReason: (reason: string) => void;
  reject: () => void;
  editing: boolean;
  setEditing: (editing: boolean) => void;
  draft: string;
  setDraft: (content: string) => void;
  canSave: boolean;
  save: () => void;
  remove: () => void;
}

async function enrich(applications: MemorialApplicationData[]): Promise<ApplicationItem[]> {
  const [users, characters] = await Promise.all([
    loadUserNames(applications.map((a) => a.userId)),
    fetchCharactersWithAnime([...new Set(applications.map((a) => a.characterId))]),
  ]);
  return applications.map((application) => ({
    ...application,
    applicant: users.get(application.userId),
    ...characters.find(({ character }) => character.characterId === application.characterId),
  }));
}

export function useApplications(
  { nav, session, dialog, revision, notifyChanged, requireLogin }: MemorialContext,
): ApplicationsModel {
  const { view, applicationId } = nav.location;
  const userId = session.user?.userId;
  const [tab, setTab] = useState(0);
  const [size, setSize] = useState(PAGE_SIZE);
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [editing, setEditing] = useState(false);
  const { busy, submit } = useSubmit(dialog);
  const { code } = APPLICATION_TABS[tab];

  const list = useAsync(
    async () => {
      if (code === null && !userId) return { items: [], hasNext: false };
      const { data } = code === null
        ? await fetchMyMemorialApplications({ size })
        : await fetchMemorialApplications({ size, memorizingCode: code });
      return { items: await enrich(data.data), hasNext: data.hasNext };
    },
    view === 'applications' ? `${tab}:${userId ?? ''}` : null,
    '신청 목록을 불러오지 못했습니다.',
    `${revision}:${size}`,
  );

  const detail = useAsync(
    async () => {
      const { data }: { data: MemorialApplicationData } = await fetchMemorialApplication(applicationId ?? 0);
      return (await enrich([data]))[0];
    },
    view === 'application' && applicationId !== undefined ? `${applicationId}:${userId ?? ''}` : null,
    '신청 내용을 불러오지 못했습니다.',
    revision,
  );
  const application = detail.data;
  const isPending = application?.state === 'PENDING';
  const draft = useDraft(editing, application?.content);

  useEffect(() => {
    setRejecting(false);
    setRejectReason('');
    setEditing(false);
  }, [applicationId]);

  /** 처리에 성공하면 모든 추모관 창을 새로 고친다. */
  const act = async (action: (id: number) => Promise<unknown>, fallback: string) => {
    if (applicationId === undefined || !(await submit(() => action(applicationId), fallback))) return false;
    notifyChanged();
    return true;
  };

  return {
    tab,
    setTab: (next) => { setTab(next); setSize(PAGE_SIZE); },
    list,
    loadMore: () => setSize((n) => n + PAGE_SIZE),
    open: (item) => nav.go({ view: 'application', applicationId: item.memorialApplicationId }),
    toggleLike: async ({ memorialApplicationId, didUserLiked }) => {
      if (!requireLogin()) return;
      const toggle = didUserLiked ? unlikeMemorialApplication : likeMemorialApplication;
      if (await submit(() => toggle(memorialApplicationId), '좋아요를 반영하지 못했습니다.')) notifyChanged();
    },
    detail,
    canReview: session.isAdmin && isPending,
    canEdit: isPending && application?.userId === userId,
    busy,
    approve: async () => {
      const name = application?.character?.name ?? '';
      if (!(await dialog.confirm({ text: `「${name}」의 추모관을 열까요?`, confirmLabel: '승인' }))) return;
      if (await act(approveMemorialApplication, '신청을 승인하지 못했습니다.')) dialog.alert(`「${name}」의 추모관을 열었습니다.`);
    },
    rejecting,
    setRejecting,
    rejectReason,
    setRejectReason,
    reject: async () => {
      const ok = await act((id) => rejectMemorialApplication(id, rejectReason.trim()), '신청을 거절하지 못했습니다.');
      if (ok) setRejecting(false);
    },
    editing,
    setEditing,
    draft: draft.value,
    setDraft: draft.setValue,
    canSave: draft.changed && draft.value.trim() !== '' && !busy,
    save: async () => {
      const ok = await act(
        (memorialApplicationId) => updateMemorialApplication({ memorialApplicationId, content: draft.value.trim() }),
        '신청 내용을 수정하지 못했습니다.',
      );
      if (ok) setEditing(false);
    },
    remove: async () => {
      if (!(await dialog.confirm({ text: '이 신청을 취소할까요?\n작성한 내용이 모두 삭제됩니다.', confirmLabel: '신청 취소' }))) return;
      if (await act(deleteMemorialApplication, '신청을 취소하지 못했습니다.')) nav.back();
    },
  };
}
