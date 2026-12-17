import { useState } from 'react';
import { DEATH_REASONS } from '../../../data/deathReasons';
import { readAsDataUrl } from '../../../services/image';
import { Button } from '../../../widgets/Button';
import { ImageCropper } from '../../../widgets/ImageCropper';
import { useMemorialModel } from '../Script';
import { APPLICATION_TABS, type ApplicationItem } from '../hooks/useApplications';
import { Article, Badge, CharacterProfile, ContentEditor, Empty, InfoTable, Loaded, Portrait, userLabel } from './Common';

const STATES = {
  PENDING: ['wait', '심사 중'],
  APPROVED: ['good', '승인됨'],
  REJECTED: ['bad', '거절됨'],
} as const;

function StateBadge({ item }: { item: ApplicationItem }) {
  const [tone, label] = STATES[item.state];
  return <Badge tone={tone}>{label}</Badge>;
}

function LikeButton({ item }: { item: ApplicationItem }) {
  const { toggleLike } = useMemorialModel('applications');
  return (
    <button className="link-button" aria-pressed={item.didUserLiked} aria-label={`좋아요 ${item.likes}`} onClick={() => toggleLike(item)}>
      {item.didUserLiked ? '♥' : '♡'} {item.likes}
    </button>
  );
}

export function MemorialApplicationTabs() {
  const { tab, setTab } = useMemorialModel('applications');
  return (
    <>
      <header className="memorial-header"><div><h1>추모관 신청 목록</h1><p>운영자가 승인하면 추모관이 열립니다.</p></div></header>
      <div className="memorial-tabs" role="tablist" style={{ margin: '0 20px' }}>
        {APPLICATION_TABS.map(({ label }, i) => (
          <button key={label} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>{label}</button>
        ))}
      </div>
    </>
  );
}

export function MemorialApplicationList() {
  const { session } = useMemorialModel('context');
  const { tab, list, loadMore, open } = useMemorialModel('applications');
  const isMine = APPLICATION_TABS[tab].code === null;
  if (isMine && !session.isLoggedIn) return <Empty>로그인하면 내가 신청한 추모관을 볼 수 있습니다.</Empty>;
  return (
    <section className="memorial-section" style={{ paddingTop: 0 }}>
      <Loaded state={list}>
        {({ items, hasNext }) => (items.length === 0 ? <Empty>신청이 없습니다.</Empty> : (
          <>
            {items.map((item) => (
              <div key={item.memorialApplicationId} className="list-row">
                <img className="memorial-thumb" src={item.character?.imageUrl} alt="" />
                <span className="memorial-row-text">
                  <strong>{item.character?.name}</strong>
                  <small>{item.anime?.name} · {userLabel(item.applicant, item.userId)} · {item.createdAt}</small>
                </span>
                {isMine && <StateBadge item={item} />}
                <LikeButton item={item} />
                <button className="link-button" onClick={() => open(item)}>신청 내용 보기</button>
              </div>
            ))}
            {hasNext && <Button label="더보기" onClick={loadMore} disabled={list.loading} style={{ width: '100%' }} />}
          </>
        ))}
      </Loaded>
    </section>
  );
}

export function MemorialApplicationDetail() {
  const model = useMemorialModel('applications');
  return (
    <Loaded state={model.detail}>
      {(item) => (
        <>
          <header className="memorial-header">
            <div>
              <h1>{item.character?.name}</h1>
              <p>{userLabel(item.applicant, item.userId)}의 신청 · {item.createdAt}</p>
            </div>
            <StateBadge item={item} />
            <LikeButton item={item} />
          </header>
          {item.rejectedReason && <p className="memorial-notice">거절 사유: {item.rejectedReason}</p>}
          {item.character && (
            <CharacterProfile character={item.character} anime={item.anime}>
              {!model.editing && <><h2>본문</h2><Article content={item.content} /></>}
            </CharacterProfile>
          )}
          <section className="memorial-section">
            {model.editing && <ContentEditor value={model.draft} onChange={model.setDraft} />}

            {model.canEdit && (
              <div className="memorial-actions">
                {model.editing ? (
                  <>
                    <Button label="취소" onClick={() => model.setEditing(false)} />
                    <Button label="저장" onClick={model.save} disabled={!model.canSave} />
                  </>
                ) : (
                  <>
                    <Button label="신청 취소" onClick={model.remove} disabled={model.busy} />
                    <Button label="본문 수정" onClick={() => model.setEditing(true)} />
                  </>
                )}
              </div>
            )}

            {model.canReview && !model.editing && (
              <div className="memorial-review">
                <strong>운영자 심사</strong>
                {model.rejecting && (
                  <input
                    autoFocus aria-label="거절 사유" placeholder="신청자에게 보여줄 거절 사유" maxLength={200}
                    value={model.rejectReason} onChange={(e) => model.setRejectReason(e.target.value)}
                  />
                )}
                {model.rejecting ? (
                  <>
                    <Button label="취소" onClick={() => model.setRejecting(false)} />
                    <Button label="거절하기" onClick={model.reject} disabled={model.busy || !model.rejectReason.trim()} />
                  </>
                ) : (
                  <>
                    <Button label="거절" onClick={() => model.setRejecting(true)} />
                    <Button label="승인" onClick={model.approve} disabled={model.busy} />
                  </>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </Loaded>
  );
}

const IMAGE = { width: 240, height: 330 };

function AnimePicker() {
  const { form, set, animeQuery, setAnimeQuery, animes } = useMemorialModel('apply');
  if (form.anime) {
    return (
      <span className="memorial-picked">
        {form.anime.name}
        <button type="button" className="link-button" onClick={() => set('anime', null)}>바꾸기</button>
      </span>
    );
  }
  return (
    <div className="memorial-picker">
      <input aria-label="애니메이션" value={animeQuery} onChange={(e) => setAnimeQuery(e.target.value)} placeholder="제목 검색" />
      <div>
        {animes.data?.map((anime) => (
          <button type="button" key={anime.animeId} onClick={() => set('anime', anime)}>{anime.name}</button>
        ))}
        {animes.data?.length === 0 && <small>검색 결과가 없습니다.</small>}
        {animes.error && <small>{animes.error}</small>}
      </div>
    </div>
  );
}

export function MemorialApplyForm() {
  const { dialog } = useMemorialModel('context');
  const { form, set, missing, busy, submit } = useMemorialModel('apply');
  const [cropping, setCropping] = useState('');

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    if (file.type.startsWith('image/')) setCropping(await readAsDataUrl(file));
    else dialog.alert('이미지 파일만 올릴 수 있습니다.');
  };

  return (
    <>
      <header className="memorial-header">
        <div>
          <input
            className="memorial-name-input" aria-label="이름" placeholder="이름을 입력해주세요" maxLength={40}
            value={form.name} onChange={(e) => set('name', e.target.value)}
          />
          <p>추모관 신청서</p>
        </div>
      </header>

      <div className="memorial-profile">
        <textarea
          className="memorial-saying" aria-label="마지막 한마디" placeholder="고인의 마지막 한마디" maxLength={200}
          value={form.saying} onChange={(e) => set('saying', e.target.value)}
        />
        <div className="memorial-profile-side">
          <label className="memorial-image-input">
            <Portrait src={form.image} />
            <span className="link-button">{form.image ? '사진 바꾸기' : '사진 올리기'}</span>
            <input
              type="file" accept="image/*" aria-label="사진"
              onChange={(e) => { void pickImage(e.target.files?.[0]); e.target.value = ''; }}
            />
          </label>
          <InfoTable rows={[
            ['나이', <input aria-label="나이" type="number" min={0} value={form.age} onChange={(e) => set('age', e.target.value)} placeholder="예) 17" />],
            ['사망 날짜', <input aria-label="사망 날짜" maxLength={10} value={form.deathOfDay} onChange={(e) => set('deathOfDay', e.target.value)} placeholder="예) 2023-04-12" />],
            ['사인(死因)', (
              <select aria-label="사인" value={form.deathReason} onChange={(e) => set('deathReason', e.target.value)}>
                <option value="" disabled>선택</option>
                {DEATH_REASONS.map((reason) => <option key={reason}>{reason}</option>)}
              </select>
            )],
            ['상세 사인', <input aria-label="상세 사인" maxLength={100} value={form.causeOfDeathDetails} onChange={(e) => set('causeOfDeathDetails', e.target.value)} placeholder="선택 입력" />],
            ['애니메이션', <AnimePicker />],
          ]} />
        </div>
      </div>

      <section className="memorial-section">
        <h2>본문</h2>
        <ContentEditor value={form.content} onChange={(content) => set('content', content)} />
        <div className="memorial-actions">
          {missing.length > 0 && <p>남은 항목: {missing.join(', ')}</p>}
          <Button label={busy ? '신청하는 중...' : '추모관 신청하기'} onClick={submit} disabled={busy || missing.length > 0} />
        </div>
      </section>

      {cropping && (
        <ImageCropper
          title="사진 자르기" src={cropping} output={IMAGE}
          onConfirm={(image) => { set('image', image); setCropping(''); }}
          onCancel={() => setCropping('')}
        />
      )}
    </>
  );
}
