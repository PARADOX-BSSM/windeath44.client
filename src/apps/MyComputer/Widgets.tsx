import type React from 'react';
import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { DEFAULT_PROFILE } from '../../data/profile';
import type { AsyncState } from '../../services/useAsync';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import { ImageCropper } from '../../widgets/ImageCropper';
import type { MemorialItem } from './api';
import type { MyComputerModel } from './Script';

const t = tokens;
const useModel = () => usePduiData().myComputer as MyComputerModel;

const BUTTON: React.CSSProperties = { width: 124, padding: '6px 0' };
const text = (size: number, color: string = t.color.black): React.CSSProperties =>
  ({ fontFamily: t.font.family, fontSize: size, lineHeight: 1.4, color, wordBreak: 'keep-all', overflowWrap: 'anywhere' });

function Layout({ children }: { children?: React.ReactNode }) {
  return <div className="my-computer">{children}</div>;
}

function Profile() {
  const { session, draft, setName, startEdit, cancelEdit, save, saving, pickImage, toggleAuth } = useModel();
  const image = (draft ? draft.profile : session.user?.profile) || DEFAULT_PROFILE;
  const portrait = (
    <img
      src={image} alt="프로필 사진"
      style={{ display: 'block', width: 100, height: 100, objectFit: 'cover', background: '#fff', border: `2px solid ${t.color.titleBar}` }}
    />
  );

  return (
    <div className="my-computer-profile">
      {draft ? (
        <>
          <label className="choice" style={{ position: 'relative', cursor: 'pointer', textAlign: 'center', ...text(13, '#a93a9c') }}>
            {portrait}
            사진 바꾸기
            <input
              type="file" accept="image/*" aria-label="프로필 사진 바꾸기"
              onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ''; }}
              style={{ position: 'absolute', inset: 0, width: '100%', opacity: 0, cursor: 'pointer' }}
            />
          </label>
          <input
            aria-label="이름" value={draft.name} maxLength={20} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancelEdit(); }}
            style={{ ...text(16), width: '100%', padding: '4px 6px', textAlign: 'center', border: `1px solid ${t.color.titleBar}` }}
          />
          <Button label={saving ? '저장 중...' : '저장'} onClick={save} disabled={saving} style={BUTTON} />
          <Button label="취소" onClick={cancelEdit} disabled={saving} style={BUTTON} />
        </>
      ) : (
        <>
          {portrait}
          <div style={{ textAlign: 'center' }}>
            <div style={text(16)}>{session.user?.name ?? '손님'}</div>
            {session.user && <div style={text(12, '#6b4468')}>@{session.user.userId}</div>}
            {session.isAdmin && <div style={text(12, '#a3217f')}>운영자</div>}
          </div>
          {session.isLoggedIn && <Button label="프로필 수정" onClick={startEdit} style={BUTTON} />}
        </>
      )}
      <div style={{ marginTop: 'auto' }}>
        <Button label={session.isLoggedIn ? '로그아웃' : '로그인'} onClick={toggleAuth} style={BUTTON} />
      </div>
    </div>
  );
}

function Message({ children }: { children?: React.ReactNode }) {
  return <div style={{ ...text(14, '#6b5b6a'), width: '100%', padding: 20, textAlign: 'center' }}>{children}</div>;
}

/** 로그인·불러오기·빈 목록 상태를 한 곳에서 처리한다. */
function MemorialPanel<T>({ state, items, empty, children }: {
  state: AsyncState<T>; items: MemorialItem[] | undefined; empty: string; children: (items: MemorialItem[]) => React.ReactNode;
}) {
  const { session } = useModel();
  if (!session.isLoggedIn) return <Message>로그인 후 이용할 수 있습니다.</Message>;
  if (items) return items.length > 0 ? <>{children(items)}</> : <Message>{empty}</Message>;
  if (state.error) return <Message>{state.error} <button className="link-button" onClick={state.reload}>다시 시도</button></Message>;
  return <Message>불러오는 중...</Message>;
}

function RecentMemorials() {
  const { recent, loadMoreRecent, visit } = useModel();
  return (
    <MemorialPanel state={recent} items={recent.data?.items} empty="방문한 추모관이 없습니다.">
      {(items) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 10 }}>
          {items.map((item) => (
            <button
              key={item.memorialId} className="icon-tile" onClick={() => visit(item)}
              style={{ width: 84, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 6 }}
            >
              <img src={item.character?.imageUrl ?? '/assets/apps/memorial.svg'} alt="" style={{ width: 48, height: 48, objectFit: 'cover', objectPosition: 'top' }} />
              <span style={{ ...text(13), textAlign: 'center' }}>{item.character?.name}</span>
            </button>
          ))}
          {recent.data?.hasNext && <Button label="더보기" onClick={loadMoreRecent} disabled={recent.loading} style={{ width: '100%' }} />}
        </div>
      )}
    </MemorialPanel>
  );
}

function ChiefMemorials() {
  const { chief, visit, manage } = useModel();
  return (
    <MemorialPanel state={chief} items={chief.data ?? undefined} empty="상주로 있는 추모관이 없습니다.">
      {(items) => items.map((item) => (
        <div key={item.memorialId} className="list-row" style={{ padding: '8px 12px', flexWrap: 'wrap' }}>
          <img src={item.character?.imageUrl ?? '/assets/apps/memorial.svg'} alt="" style={{ width: 40, height: 40, objectFit: 'cover', objectPosition: 'top' }} />
          <span style={{ flex: '1 1 120px', ...text(14) }}>{item.character?.name}의 추모관</span>
          <button className="link-button" onClick={() => visit(item)}>방문</button>
          <button className="link-button" onClick={() => manage(item)}>수정 요청 관리</button>
        </div>
      ))}
    </MemorialPanel>
  );
}

function ProfileCropper() {
  const { croppingSrc, confirmCrop, cancelCrop } = useModel();
  if (!croppingSrc) return null;
  return (
    <ImageCropper
      title="프로필 사진 자르기" src={croppingSrc} output={{ width: 200, height: 200 }}
      onConfirm={confirmCrop} onCancel={cancelCrop}
    />
  );
}

const widgets = {
  MyComputerLayout: Layout,
  MyComputerProfile: Profile,
  MyComputerRecentMemorials: RecentMemorials,
  MyComputerChiefMemorials: ChiefMemorials,
  MyComputerCropper: ProfileCropper,
};

Object.entries(widgets).forEach(([name, widget]) => {
  defaultRegistry.register(name, widget as React.ComponentType<Record<string, unknown>>);
});
