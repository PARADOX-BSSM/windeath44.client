import { useEffect, useMemo, useState } from 'react';
import { useKernel } from '@windeath44/core/react';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import { describeApiError } from '../../services/api/errors';
import { useSession, type Session } from '../../services/auth/session';
import { useDialog } from '../../services/dialog/dialog';
import { readAsDataUrl } from '../../services/image';
import { useAsync, type AsyncState } from '../../services/useAsync';
import { useLaunchApp } from '../../services/window/launch';
import { loadChiefMemorials, loadRecentMemorials, updateUserName, updateUserProfile, type MemorialItem } from './api';

const PAGE_SIZE = 8;

export interface MyComputerModel {
  session: Session;
  recent: AsyncState<{ items: MemorialItem[]; hasNext: boolean }>;
  loadMoreRecent: () => void;
  chief: AsyncState<MemorialItem[]>;
  visit: (item: MemorialItem) => void;
  manage: (item: MemorialItem) => void;
  /** 프로필을 고치는 중이 아니면 null */
  draft: { name: string; profile: string } | null;
  setName: (name: string) => void;
  startEdit: () => void;
  cancelEdit: () => void;
  save: () => void;
  saving: boolean;
  croppingSrc: string;
  pickImage: (file: File | undefined) => void;
  confirmCrop: (image: string) => void;
  cancelCrop: () => void;
  toggleAuth: () => void;
}

export function useMyComputerScript() {
  const kernel = useKernel();
  const dialog = useDialog();
  const launchApp = useLaunchApp();
  const session = useSession();
  const { user, isLoggedIn } = session;
  const [size, setSize] = useState(PAGE_SIZE);
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState<MyComputerModel['draft']>(null);
  const [saving, setSaving] = useState(false);
  const [croppingSrc, setCroppingSrc] = useState('');

  // 추모관에서 절을 하거나 승인이 나면 상주 목록이 달라진다.
  useEffect(() => {
    const token = kernel.bus.subscribe('memorial:changed', () => setRevision((n) => n + 1));
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  useEffect(() => { setDraft(null); }, [user?.userId]);

  const key = user?.userId ?? null;
  const recent = useAsync(() => loadRecentMemorials(size), key, '방문 기록을 불러오지 못했습니다.', `${revision}:${size}`);
  const chief = useAsync(loadChiefMemorials, key, '상주 추모관을 불러오지 못했습니다.', revision);

  const openMemorial = (title: string, view: string, { memorialId }: MemorialItem) =>
    launchApp({ appId: 'app.memorial', title, args: { view, memorialId } });

  const save = async () => {
    if (!draft || !user) return;
    const name = draft.name.trim();
    if (!name) { dialog.alert('이름을 입력해주세요.'); return; }
    setSaving(true);
    try {
      if (name !== user.name) await updateUserName(name);
      if (draft.profile !== user.profile) await updateUserProfile(draft.profile);
      kernel.bus.publish('auth:refresh', 0, {});
      setDraft(null);
    } catch (e) {
      dialog.alert(describeApiError(e, '프로필을 수정하지 못했습니다.'));
    } finally {
      setSaving(false);
    }
  };

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    if (file.type.startsWith('image/')) setCroppingSrc(await readAsDataUrl(file));
    else dialog.alert('이미지 파일만 올릴 수 있습니다.');
  };

  const model: MyComputerModel = {
    session,
    recent,
    loadMoreRecent: () => setSize((n) => n + PAGE_SIZE),
    chief,
    visit: (item) => openMemorial(`${item.character?.name ?? ''}의 추모관`, 'viewer', item),
    manage: (item) => openMemorial('수정 요청 관리', 'requests', item),
    draft,
    setName: (name) => setDraft((prev) => (prev ? { ...prev, name } : prev)),
    startEdit: () => { if (user) setDraft({ name: user.name, profile: user.profile }); },
    cancelEdit: () => setDraft(null),
    save,
    saving,
    croppingSrc,
    pickImage,
    confirmCrop: (profile) => { setDraft((prev) => (prev ? { ...prev, profile } : prev)); setCroppingSrc(''); },
    cancelCrop: () => setCroppingSrc(''),
    toggleAuth: () => { kernel.bus.publish(isLoggedIn ? 'auth:logout' : 'auth:show', 0, {}); },
  };

  const handlers = useMemo<HandlerRegistry>(() => ({}), []);
  return { handlers, data: { myComputer: model } };
}
