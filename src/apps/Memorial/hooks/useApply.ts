import { useCallback, useState } from 'react';
import {
  createCharacter, fetchAnimes, uploadCharacterImage, type AnimeData,
} from '../../../services/api/anime';
import { applyMemorial } from '../../../services/api/memorial/application';
import { dataUrlToFile } from '../../../services/image';
import { useAsync, useDebounced, type AsyncState } from '../../../services/useAsync';
import type { MemorialContext } from './context';
import { useSubmit } from './useSubmit';

export interface ApplyForm {
  name: string;
  age: string;
  deathOfDay: string;
  deathReason: string;
  causeOfDeathDetails: string;
  saying: string;
  content: string;
  image: string;
  anime: AnimeData | null;
}

const EMPTY: ApplyForm = {
  name: '', age: '', deathOfDay: '', deathReason: '', causeOfDeathDetails: '', saying: '', content: '', image: '', anime: null,
};

export interface ApplyModel {
  form: ApplyForm;
  set: <K extends keyof ApplyForm>(key: K, value: ApplyForm[K]) => void;
  animeQuery: string;
  setAnimeQuery: (query: string) => void;
  animes: AsyncState<AnimeData[]>;
  /** 비어 있으면 신청할 수 있다. */
  missing: string[];
  busy: boolean;
  submit: () => void;
}

function findMissing(form: ApplyForm): string[] {
  const age = Number(form.age);
  return [
    [form.image, '사진'],
    [form.name.trim(), '이름'],
    [form.age !== '' && Number.isInteger(age) && age >= 0, '나이'],
    [form.deathOfDay, '사망 날짜'],
    [form.deathReason, '사인'],
    [form.anime, '애니메이션'],
    [form.saying.trim(), '마지막 한마디'],
    [form.content.trim(), '본문'],
  ].flatMap(([filled, label]) => (filled ? [] : [String(label)]));
}

export function useApply({ nav, dialog, notifyChanged, requireLogin }: MemorialContext): ApplyModel {
  const [form, setForm] = useState(EMPTY);
  const [animeQuery, setAnimeQuery] = useState('');
  const query = useDebounced(animeQuery.trim());
  const { busy, submit } = useSubmit(dialog);

  const animes = useAsync(
    async () => (await fetchAnimes({ size: 8, animeName: query })).data,
    nav.location.view === 'apply' && !form.anime ? query : null,
    '애니메이션을 검색하지 못했습니다.',
  );

  const set = useCallback(<K extends keyof ApplyForm>(key: K, value: ApplyForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const missing = findMissing(form);

  return {
    form,
    set,
    animeQuery,
    setAnimeQuery,
    animes,
    missing,
    busy,
    submit: async () => {
      const { anime } = form;
      if (!requireLogin() || missing.length > 0 || !anime) return;
      const ok = await submit(async () => {
        const imageUrl = await uploadCharacterImage(await dataUrlToFile(form.image, 'character.jpg'));
        const characterId = await createCharacter({
          animeId: anime.animeId,
          name: form.name.trim(),
          age: Number(form.age),
          saying: form.saying.trim(),
          deathReason: form.deathReason,
          causeOfDeathDetails: form.causeOfDeathDetails.trim(),
          deathOfDay: form.deathOfDay,
          imageUrl,
        });
        await applyMemorial({ characterId, content: form.content.trim() });
      }, '추모관을 신청하지 못했습니다.');
      if (!ok) return;
      setForm(EMPTY);
      setAnimeQuery('');
      notifyChanged();
      nav.go({ view: 'applications' });
      dialog.alert('추모관을 신청했습니다.\n운영자가 승인하면 추모관이 열립니다.');
    },
  };
}
