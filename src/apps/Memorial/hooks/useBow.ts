import { useEffect, useRef, useState } from 'react';
import { getBowByUserId, getBowStatus, memorialBow, type BowStatus, type UserBow } from '../../../services/api/memorial';
import { useAsync, type AsyncState } from '../../../services/useAsync';
import type { MemorialDetail } from '../api';
import type { MemorialContext } from './context';
import { useSubmit } from './useSubmit';

/** 절은 두 번 올린다. 두 번째 절에서 기록된다. */
const BOWS_REQUIRED = 2;
const BOW_DURATION = 1000;

export interface Mourner {
  userId: string;
  name: string;
  profile: string;
  bowCount: number;
}

export interface BowModel {
  mourners: AsyncState<Mourner[]>;
  mine: UserBow | null;
  isLoggedIn: boolean;
  phase: 'loading' | 'ready' | 'bowing' | 'waiting';
  /** 지금까지 올린 절 (0~2) */
  step: number;
  justFinished: boolean;
  remaining: number;
  bow: () => void;
}

const parseServerTime = (value: string) => new Date(value.replace(' ', 'T')).getTime();

export function useBow(
  { nav, session, dialog, revision, notifyChanged, requireLogin }: MemorialContext,
  detail: MemorialDetail | null,
): BowModel {
  const { view, memorialId } = nav.location;
  const active = view === 'bow' && memorialId !== undefined;
  const userId = session.user?.userId;
  const { submit } = useSubmit(dialog);
  const [step, setStep] = useState(0);
  const [bowing, setBowing] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const [now, setNow] = useState(Date.now);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const chiefs = detail?.chiefs;
  const mourners = useAsync(
    async () => {
      const counted = await Promise.all((chiefs ?? []).map(async ({ userId: id, name, profile }) => {
        const { data }: { data: UserBow } = await getBowByUserId({ userId: id, memorialId: memorialId ?? 0 });
        return { userId: id, name, profile, bowCount: data.bowCount };
      }));
      return counted.sort((a, b) => b.bowCount - a.bowCount);
    },
    active && chiefs ? String(memorialId) : null,
    '상주를 불러오지 못했습니다.',
    `${revision}:${chiefs?.map((chief) => chief.userId).join()}`,
  );

  const status = useAsync(
    async () => {
      const target = { userId: userId ?? '', memorialId: memorialId ?? 0 };
      const [mine, bowStatus]: [{ data: UserBow }, { data: BowStatus }] =
        await Promise.all([getBowByUserId(target), getBowStatus(target)]);
      return { mine: mine.data, ...bowStatus.data };
    },
    active && userId ? `${memorialId}:${userId}` : null,
    '절 기록을 불러오지 못했습니다.',
    revision,
  );

  const availableAt = status.data && !status.data.canBow ? parseServerTime(status.data.availableAt) : 0;
  const remaining = Math.max(0, availableAt - now);
  const waiting = remaining > 0;

  useEffect(() => {
    if (!availableAt) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [availableAt]);

  const bow = () => {
    if (bowing || waiting || memorialId === undefined || !requireLogin()) return;
    const next = step + 1;
    setBowing(true);
    setJustFinished(false);
    timer.current = setTimeout(async () => {
      if (next < BOWS_REQUIRED) {
        setStep(next);
      } else {
        const ok = await submit(() => memorialBow(memorialId), '절을 올리지 못했습니다.');
        setStep(0);
        setJustFinished(ok);
        notifyChanged();
      }
      setBowing(false);
    }, BOW_DURATION);
  };

  let phase: BowModel['phase'] = 'ready';
  if (bowing) phase = 'bowing';
  else if (waiting) phase = 'waiting';
  // 절을 올린 직후에는 다음 가능 시각을 받을 때까지 기다린다.
  else if (status.loading) phase = 'loading';

  return { mourners, mine: status.data?.mine ?? null, isLoggedIn: session.isLoggedIn, phase, step, justFinished, remaining, bow };
}
