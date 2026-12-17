import { useEffect, useMemo, useState } from 'react';
import {
  fetchMemorialPullRequests, getPullRequestDiff, mergeMemorialPullRequest, rejectMemorialPullRequest,
  resolveMemorialPullRequest, type MemorialPullRequestData,
} from '../../../services/api/memorial';
import type { UserData } from '../../../services/api/user';
import { useAsync, type AsyncState } from '../../../services/useAsync';
import { loadUserNames } from '../api';
import { diffLines, parseConflict, type ConflictSegment, type DiffLine } from '../diff';
import type { MemorialContext } from './context';
import type { DetailModel } from './useDetail';
import { useSubmit } from './useSubmit';

export interface PullRequestItem extends MemorialPullRequestData {
  author?: UserData;
}

export interface PullRequestsModel {
  state: AsyncState<PullRequestItem[]>;
  /** 공개된 적이 있는 문서. 최근 순 */
  history: PullRequestItem[];
  /** 상주의 확인을 기다리는 요청이 먼저 온다. */
  requests: PullRequestItem[];
  selected: PullRequestItem | null;
  /** 선택한 기록·요청이 바꾼 내용 */
  diff: DiffLine[];
  isLatest: boolean;
  canReview: boolean;
  hasConflict: AsyncState<{ diffContent: string; hasConflicts: boolean }>;
  segments: ConflictSegment[];
  /** 충돌마다 최종으로 쓸 내용. 아직 고르지 않았으면 null */
  choices: Array<string | null>;
  choose: (index: number, text: string) => void;
  busy: boolean;
  openRevision: (item: PullRequestItem) => void;
  openRequest: (item: PullRequestItem) => void;
  merge: () => void;
  reject: () => void;
  goConflict: () => void;
  resolve: () => void;
}

const VIEWS = ['history', 'revision', 'requests', 'request', 'conflict'];
const byRecent = (a: PullRequestItem, b: PullRequestItem) => b.updatedAt.localeCompare(a.updatedAt);

export function usePullRequests(
  { nav, dialog, revision, notifyChanged }: MemorialContext,
  detail: DetailModel,
): PullRequestsModel {
  const { view, memorialId, pullRequestId } = nav.location;
  const { busy, submit } = useSubmit(dialog);

  const state = useAsync(
    async () => {
      const { data }: { data: MemorialPullRequestData[] } = await fetchMemorialPullRequests(memorialId ?? 0);
      const users = await loadUserNames(data.map((pr) => pr.userId));
      return data.map((pr): PullRequestItem => ({ ...pr, author: users.get(pr.userId) })).sort(byRecent);
    },
    VIEWS.includes(view) && memorialId !== undefined ? String(memorialId) : null,
    '수정 기록을 불러오지 못했습니다.',
    revision,
  );

  const history = useMemo(
    () => (state.data ?? []).filter((pr) => pr.state === 'APPROVED' || pr.state === 'STORED'),
    [state.data],
  );
  const requests = useMemo(() => {
    const all = (state.data ?? []).filter((pr) => pr.state !== 'STORED');
    return [...all.filter((pr) => pr.state === 'PENDING'), ...all.filter((pr) => pr.state !== 'PENDING')];
  }, [state.data]);

  const selected = state.data?.find((pr) => pr.memorialPullRequestId === pullRequestId) ?? null;
  const historyIndex = history.findIndex((pr) => pr.memorialPullRequestId === pullRequestId);

  // 이미 공개된 문서는 바로 이전 문서와, 나머지 요청은 지금 공개된 문서와 비교한다.
  const before = historyIndex >= 0
    ? history[historyIndex + 1]?.memorialCommit.content ?? ''
    : detail.state.data?.memorial.content ?? '';
  const after = selected?.memorialCommit.content;
  const diff = useMemo(() => (after === undefined ? [] : diffLines(before, after)), [before, after]);

  const isPending = selected?.state === 'PENDING';
  const hasConflict = useAsync(
    async () => {
      const response: { data: { diffContent: string; hasConflicts: boolean } } = await getPullRequestDiff(pullRequestId ?? 0);
      return response.data;
    },
    (view === 'request' || view === 'conflict') && isPending ? String(pullRequestId) : null,
    '변경 내용을 비교하지 못했습니다.',
    revision,
  );

  const diffContent = hasConflict.data?.diffContent;
  const segments = useMemo(() => (diffContent === undefined ? [] : parseConflict(diffContent)), [diffContent]);
  const [choices, setChoices] = useState<Array<string | null>>([]);
  useEffect(() => { setChoices(segments.map(() => null)); }, [segments]);

  const finish = (message: string) => {
    notifyChanged();
    dialog.alert(message);
  };

  return {
    state,
    history,
    requests,
    selected,
    diff,
    isLatest: historyIndex === 0,
    canReview: detail.isChief && isPending,
    hasConflict,
    segments,
    choices,
    choose: (index, text) => setChoices((prev) => prev.map((choice, i) => (i === index ? text : choice))),
    busy,
    openRevision: (item) => nav.go({ view: 'revision', memorialId, pullRequestId: item.memorialPullRequestId }),
    openRequest: (item) => nav.go({ view: 'request', memorialId, pullRequestId: item.memorialPullRequestId }),
    merge: async () => {
      if (pullRequestId === undefined) return;
      if (await submit(() => mergeMemorialPullRequest(pullRequestId), '수정 요청을 병합하지 못했습니다.')) {
        nav.back();
        finish('수정 요청을 문서에 반영했습니다.');
      }
    },
    reject: async () => {
      if (pullRequestId === undefined) return;
      if (!(await dialog.confirm({ text: '이 수정 요청을 거절할까요?', confirmLabel: '거절' }))) return;
      if (await submit(() => rejectMemorialPullRequest(pullRequestId), '수정 요청을 거절하지 못했습니다.')) {
        nav.back();
        finish('수정 요청을 거절했습니다.');
      }
    },
    goConflict: () => nav.go({ view: 'conflict', memorialId, pullRequestId }),
    resolve: async () => {
      if (pullRequestId === undefined) return;
      const resolved = segments.map((segment, i) => (segment.type === 'text' ? segment.text : choices[i] ?? '')).join('');
      const ok = await submit(
        () => resolveMemorialPullRequest({ memorialPullRequestId: pullRequestId, resolved }), '충돌을 해결하지 못했습니다.',
      );
      if (ok) {
        nav.backTo('requests');
        finish('충돌을 해결하고 문서에 반영했습니다.');
      }
    },
  };
}
