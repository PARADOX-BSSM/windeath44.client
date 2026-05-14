import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import { ScrollBox } from '../../widgets/ScrollBox';
import type React from 'react';
import { parseCustomContent } from './parseCustomContent';

const t = tokens;

const registerWidgets = () => {
  defaultRegistry.register('MemorialTitle', MemorialTitle as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialPinkBar', MemorialPinkBar as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialContainer', MemorialContainer as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialScrollView', MemorialScrollView as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialMenuHeader', MemorialMenuHeader as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialMenuBody', MemorialMenuBody as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialMenuFooter', MemorialMenuFooter as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialSearchScreen', MemorialSearchScreen as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialViewerHeader', MemorialViewerHeader as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialProfileSection', MemorialProfileSection as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialArticleSection', MemorialArticleSection as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialCommentSection', MemorialCommentSection as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialApplyForm', MemorialApplyForm as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialCommitForm', MemorialCommitForm as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialHistoryList', MemorialHistoryList as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialPRList', MemorialPRList as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialPRDetail', MemorialPRDetail as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialConflictEditor', MemorialConflictEditor as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialBowSection', MemorialBowSection as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialApplicationList', MemorialApplicationList as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialApplicationViewer', MemorialApplicationViewer as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialTabBar', MemorialTabBar as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialLoading', MemorialLoading as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('MemorialErrorMsg', MemorialErrorMsg as React.ComponentType<Record<string, unknown>>);
};
registerWidgets();

export function MemorialTitle({ text }: { text?: string }) {
  return (
    <div style={{ fontFamily: t.font.family, fontSize: '1.875rem', fontWeight: 400, color: '#000', lineHeight: 'normal' }}>
      {text ?? ''}
    </div>
  );
}

export function MemorialPinkBar() {
  return <div style={{ width: '100%', height: 10, background: '#ffbbf5' }} />;
}

export function MemorialContainer({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#ffd3fb' }}>
      {children}
    </div>
  );
}

export function MemorialScrollView({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', background: '#fff' }}>
      {children}
    </div>
  );
}

// ===== MENU =====

export function MemorialMenuHeader() {
  const data = usePduiData();
  const version = String(data._version ?? '');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px 32px 0' }}>
      <MemorialTitle text="최애의 사인(死因)" />
      <span style={{ fontFamily: t.font.family, fontSize: 16, color: '#000' }}>ver {version}</span>
    </div>
  );
}

export function MemorialMenuBody() {
  const data = usePduiData();
  const description = data._description as React.ReactNode;
  const items = (data._menuItems as Array<{ name: string; selected: boolean }>) ?? [];
  const onSelect = data._onMenuSelect as ((idx: number) => void) | undefined;

  const btnStyle = (selected: boolean): React.CSSProperties => ({
    minWidth: 160,
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: t.font.family,
    fontSize: 16,
    background: selected ? '#ffbbf5' : '#ffd3fb',
    border: 'none',
    cursor: 'pointer',
    padding: '0 16px',
    boxShadow: selected
      ? 'inset -1px -1px 0 0 #fff, inset 1px 1px 0 0 #2e2e2e, inset -2px -2px 0 0 #ffbbf5, inset 2px 2px 0 0 #dcafdd'
      : 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
  });

  return (
    <div style={{ display: 'flex', flex: 1, padding: '8px 32px', gap: 32, minHeight: 0 }}>
      <div style={{
        flex: 1,
        background: '#fff',
        padding: 16,
        fontFamily: t.font.family,
        fontSize: 16,
        lineHeight: 'normal',
        boxShadow: t.shadow.inset,
        overflowY: 'auto',
      }}>
        {description}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingLeft: 32 }}>
        {items.map((item, idx) => (
          <button key={idx} style={btnStyle(item.selected)} onClick={() => onSelect?.(idx)}>
            {item.name || '(준비 중)'}
          </button>
        ))}
        <div style={{ height: 3, background: '#dcafdd', boxShadow: 'inset -1.32px -1.32px 0 0 #fff', marginTop: 'auto' }} />
      </div>
    </div>
  );
}

export function MemorialMenuFooter() {
  const data = usePduiData();
  const active = data._submitActive === true;
  const onSubmit = data._onSubmit as (() => void) | undefined;
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 32px 24px' }}>
      <button
        onClick={onSubmit}
        disabled={!active}
        style={{
          minWidth: 160,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: t.font.family,
          fontSize: 16,
          background: active ? '#ffd3fb' : '#eee',
          border: 'none',
          cursor: active ? 'pointer' : 'not-allowed',
          opacity: active ? 1 : 0.5,
          padding: '0 16px',
          boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
        }}
      >
        입장하기
      </button>
    </div>
  );
}

// ===== SEARCH =====

export function MemorialSearchScreen() {
  const data = usePduiData();
  const searchName = String(data._searchName ?? '');
  const searchAni = String(data._searchAni ?? '');
  const searchDeath = String(data._searchDeath ?? '모두');
  const deathReasons = (data._searchDeathReasons as string[]) ?? [];
  const searchPage = (data._searchPage as number) ?? 1;
  const searchMaxPage = (data._searchMaxPage as number) ?? 1;
  const searchResults = (data._searchResults as Array<{ characterId: number; name: string; imageUrl: string; animeId: number }>) ?? [];
  const searchMemorials = (data._searchMemorials as Array<{ memorialId: number; characterId: number }>) ?? [];
  const searchLoading = data._searchLoading === true;
  const onNameChange = data._onSearchNameChange as ((val: string) => void) | undefined;
  const onAniChange = data._onSearchAniChange as ((val: string) => void) | undefined;
  const onDeathChange = data._onSearchDeathChange as ((val: string) => void) | undefined;
  const onPageChange = data._onSearchPageChange as ((page: number) => void) | undefined;
  const onViewMemorial = data._onViewMemorial as ((characterId: number) => void) | undefined;

  const inputStyle: React.CSSProperties = {
    width: 250,
    padding: '4px 8px',
    fontFamily: 'Galmuri11',
    fontSize: 16,
    border: 'none',
    background: '#fff',
    boxShadow: t.shadow.inset,
  };

  const btnStyle = (selected: boolean, hidden?: boolean): React.CSSProperties => ({
    width: 32,
    height: 32,
    display: hidden ? 'none' : 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Galmuri11',
    fontSize: 16,
    background: selected ? '#ffbbf5' : '#ffd3fb',
    border: 'none',
    cursor: 'pointer',
    boxShadow: selected ? t.shadow.buttonDown : t.shadow.buttonUp,
  });

  const filteredResults = searchResults.filter((char) =>
    searchMemorials.some((m) => m.characterId === char.characterId),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#ffd3fb', padding: '15px 26px 6px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flex: 1, gap: 10, overflow: 'hidden', minHeight: 0 }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: 16,
          background: '#ffd3fb',
          boxShadow: t.shadow.windowFrame,
          minWidth: 260,
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>이름</label>
            <input
              type="text"
              value={searchName}
              onChange={(e) => onNameChange?.(e.target.value)}
              placeholder="캐릭터 이름"
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>애니메이션</label>
            <input
              type="text"
              value={searchAni}
              onChange={(e) => onAniChange?.(e.target.value)}
              placeholder="애니메이션 이름"
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>사인</label>
            <select
              value={searchDeath}
              onChange={(e) => onDeathChange?.(e.target.value)}
              style={inputStyle}
            >
              {deathReasons.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            background: '#fff',
            boxShadow: t.shadow.inset,
            overflow: 'auto',
          }}>
            {searchLoading ? (
              <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Galmuri11', color: '#e774dd' }}>
                검색 중...
              </div>
            ) : filteredResults.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Galmuri11', color: '#888' }}>
                검색 결과가 없습니다.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 12, padding: 16 }}>
                {filteredResults.map((char) => (
                  <div
                    key={char.characterId}
                    onClick={() => onViewMemorial?.(char.characterId)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: 56,
                      height: 56,
                      border: '2px solid #2e2e2e',
                      background: char.imageUrl ? `url(${char.imageUrl})` : '#eee',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }} />
                    <span style={{ fontFamily: 'Galmuri11', fontSize: 11, color: '#2e2e2e', textAlign: 'center' }}>{char.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 8 }}>
            <button style={btnStyle(false)} onClick={() => onPageChange?.(1)}>1</button>
            <span style={{ fontFamily: 'Galmuri11', color: '#888' }}>...</span>
            <button style={btnStyle(searchPage === 1, searchPage === 1)} onClick={() => onPageChange?.(searchPage - 1)} disabled={searchPage === 1}>{searchPage - 1}</button>
            <button style={btnStyle(true)}>{searchPage}</button>
            <button style={btnStyle(false, searchPage === searchMaxPage)} onClick={() => onPageChange?.(searchPage + 1)} disabled={searchPage === searchMaxPage}>{searchPage + 1}</button>
            <span style={{ fontFamily: 'Galmuri11', color: '#888' }}>...</span>
            <button style={btnStyle(false)} onClick={() => onPageChange?.(searchMaxPage)}>{searchMaxPage}</button>
          </div>
        </div>
      </div>
      <div style={{
        marginTop: 6,
        borderTop: '1px solid #808080',
        borderLeft: '1px solid #808080',
        flexShrink: 0,
      }}>
        <div style={{
          borderRight: '1px solid #ffffff',
          borderBottom: '1px solid #ffffff',
          background: t.color.darkPrimary,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          paddingLeft: 4,
          fontFamily: 'Galmuri11',
          fontSize: 14,
          color: '#2e2e2e',
          height: 24,
        }}>
          {filteredResults.length}개체
        </div>
      </div>
    </div>
  );
}

// ===== VIEWER =====

export function MemorialViewerHeader() {
  const data = usePduiData();
  const name = String(data.name ?? '');
  const updatedAt = String(data.updatedAt ?? '');
  const onHistory = data._onHistory as (() => void) | undefined;
  const onEdit = data._onEdit as (() => void) | undefined;

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    const Y = d.getFullYear();
    const M = String(d.getMonth() + 1).padStart(2, '0');
    const D = String(d.getDate()).padStart(2, '0');
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? '오후' : '오전';
    if (h > 12) h -= 12;
    if (h === 0) h = 12;
    return `${Y}-${M}-${D}. ${ampm} ${h}:${m}`;
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, padding: '12px 16px 0' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <h1 style={{ fontFamily: 'Galmuri11', fontSize: 24, fontWeight: 400, color: '#2e2e2e', margin: 0 }}>{name}</h1>
        <p style={{ fontFamily: 'Galmuri11', fontSize: 12, color: '#2e2e2e', margin: 0 }}>최근 수정: {formatDate(updatedAt)}</p>
      </div>
      <span onClick={onHistory} style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#e774dd', cursor: 'pointer' }}>기록</span>
      <span onClick={onEdit} style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#e774dd', cursor: 'pointer', textDecoration: 'underline' }}>문서 수정</span>
    </div>
  );
}

export function MemorialProfileSection() {
  const data = usePduiData();
  const name = String(data.name ?? '');
  const imageUrl = String(data.profileImage ?? '');
  const age = data.age as number | undefined;
  const deathOfDay = String(data.date ?? '');
  const deathReason = String(data.deathReason ?? '');
  const causeOfDeathDetails = String(data.causeOfDeathDetails ?? '');
  const anime = String(data.anime ?? '');
  const saying = String(data.phrase ?? '');
  const onBow = data._onBow as (() => void) | undefined;

  return (
    <div style={{ display: 'flex', padding: '6px 8px', justifyContent: 'center', alignItems: 'flex-start', gap: 8 }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {saying && (
          <div style={{
            position: 'relative',
            color: '#4a4a4a',
            fontFamily: "'Galmuri11', serif",
            fontSize: 16,
            fontStyle: 'italic',
            fontWeight: 500,
            lineHeight: 1.5,
            backgroundColor: '#f0f0f0',
            padding: '20px 28px',
            borderLeft: '4px solid #e774dd',
            borderRadius: 3,
            margin: '6px 0',
          }}>
            <span style={{ position: 'absolute', top: 6, left: 4, fontSize: 24, color: '#e774dd' }}>&ldquo;</span>
            {saying}
            <span style={{ position: 'absolute', bottom: -6, right: 8, fontSize: 24, color: '#e774dd' }}>&rdquo;</span>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 6, position: 'relative' }}>
          <div style={{
            width: 96, height: 132,
            border: '8px solid #000',
            background: imageUrl ? `url(${imageUrl})` : '#fff',
            backgroundSize: 'cover', backgroundPosition: 'center',
          }} />
          <p style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', margin: 0 }}>{name}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid #e774dd' }}>
          <InfoTableRow label="나이" value={age ? `향년 ${age}세` : ''} />
          <InfoTableRow label="사망 날짜" value={deathOfDay} />
          <InfoTableRow label="사인(死因)" value={deathReason} />
          <InfoTableRow label="상세 사인" value={causeOfDeathDetails} />
          <InfoTableRow label="애니메이션" value={anime} />
        </div>
        {onBow && (
          <button onClick={onBow} style={{
            width: 180, height: 40, padding: '8px 16px',
            background: '#ffd3fb', border: 'none',
            fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', cursor: 'pointer',
            boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
          }}>
            절 하러가기
          </button>
        )}
      </div>
    </div>
  );
}

function InfoTableRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', width: 220, alignItems: 'flex-start' }}>
      <div style={{
        width: 72, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center',
        border: '1px solid #e774dd', background: '#ffd3fb', color: '#fd51a7',
        fontFamily: 'Galmuri11', fontSize: 12, boxSizing: 'border-box',
      }}>{label}</div>
      <div style={{
        flex: 1, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center',
        border: '1px solid #e774dd', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 12,
      }}>{value}</div>
    </div>
  );
}

export function MemorialArticleSection() {
  const data = usePduiData();
  const content = String(data.content ?? '');
  const indexData: string[] = [];
  const parsed = parseCustomContent(indexData, content);
  return (
    <div style={{ display: 'flex', width: '100%', flexDirection: 'column', alignItems: 'flex-start', gap: 12, padding: '0 8px' }}>
      <div style={{ color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 400 }}>본문</div>
      <div style={{
        display: 'flex', padding: '0 8px', flexDirection: 'column', alignItems: 'flex-start', gap: 12,
        color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 14, lineHeight: 'normal', width: '100%',
      }}>
        {parsed}
      </div>
    </div>
  );
}

export function MemorialCommentSection() {
  const data = usePduiData();
  const comments = (data._comments as Array<{
    userId: string; content: string; likes: number; isLiked: boolean; userName?: string; createdAt: string;
  }>) ?? [];
  const commentInput = String(data._commentInput ?? '');
  const hasNext = data._hasNextComment === true;
  const onCommentChange = data._onCommentChange as ((val: string) => void) | undefined;
  const onCommentSubmit = data._onCommentSubmit as (() => void) | undefined;
  const onLoadMore = data._onLoadMoreComments as (() => void) | undefined;
  const onLike = data._onCommentLike as ((idx: number) => void) | undefined;

  return (
    <div style={{ display: 'flex', width: '100%', padding: '6px 0', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
      <div style={{ alignSelf: 'stretch', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 400 }}>추모글</div>
      <div style={{ display: 'flex', alignSelf: 'stretch', padding: '0 8px', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignSelf: 'stretch', padding: '8px 12px', alignItems: 'center', gap: 8, background: '#ffebfd' }}>
          <input
            type="text" value={commentInput}
            onChange={(e) => onCommentChange?.(e.target.value)}
            placeholder="추모글을 입력하세요." maxLength={250}
            style={{ flex: 1, fontFamily: 'Galmuri11', fontSize: 10, border: 'none', background: 'none', outline: 'none' }}
            onKeyDown={(e) => { if (e.key === 'Enter') onCommentSubmit?.(); }}
          />
          <span style={{ fontFamily: 'Galmuri11', fontSize: 8, color: '#dcafdd', whiteSpace: 'nowrap' }}>{commentInput.length}/250</span>
        </div>
        <div style={{ display: 'flex', alignSelf: 'stretch', flexDirection: 'column', alignItems: 'center', gap: 1, background: 'rgba(0,0,0,0.2)' }}>
          {comments.map((c, idx) => (
            <div key={idx} style={{ background: '#fff', padding: '8px 12px', alignSelf: 'stretch', fontFamily: 'Galmuri11', fontSize: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, color: '#e774dd' }}>{c.userName ?? c.userId}</span>
                <span style={{ fontSize: 8, color: '#888' }}>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}</span>
              </div>
              <div style={{ marginTop: 2 }}>{c.content}</div>
              <div style={{ marginTop: 2 }}>
                <span style={{ cursor: 'pointer', color: c.isLiked ? 'red' : '#888', fontSize: 10 }} onClick={() => onLike?.(idx)}>❤ {c.likes}</span>
              </div>
            </div>
          ))}
          {hasNext && (
            <button onClick={onLoadMore} style={{
              width: '100%', padding: '8px 12px', background: '#fff', border: 'none', cursor: 'pointer',
              color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 10,
            }}>더보기</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== APPLY =====

export function MemorialApplyForm() {
  const data = usePduiData();
  const userName = String(data._userName ?? 'guest');
  const setField = data._setField as ((key: string, val: string) => void) | undefined;
  const fields = data as Record<string, unknown>;
  const onSubmit = data._onSubmit as (() => void) | undefined;
  const submitLabel = String(data._submitLabel ?? '추모관 신청하기');

  return (
    <div style={{ display: 'flex', width: '100%', padding: '16px 16px 24px', flexDirection: 'column', alignItems: 'center', gap: '2rem', background: '#fff', overflow: 'auto', boxSizing: 'border-box', height: '100%' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, flex: 1 }}>
            <input
              type="text" placeholder="이름을 입력해주세요..."
              value={String(fields.name ?? '')}
              onChange={(e) => setField?.('name', e.target.value)}
              style={{ width: '100%', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 24, border: 'none', outline: 'none', background: 'none' }}
            />
            <p style={{ fontFamily: 'Galmuri11', fontSize: 12, color: '#2e2e2e', margin: 0 }}>문서 수정 중</p>
          </div>
          <p style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#e774dd', margin: 0 }}>@{userName}의 요청</p>
        </div>
        <div style={{ display: 'flex', width: '100%', padding: '6px 4px', justifyContent: 'center', alignItems: 'center', background: '#fff' }}>
          <div style={{ display: 'flex', padding: '4px 8px', justifyContent: 'flex-end', alignItems: 'center', gap: 8, background: '#ffeefd' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 128, height: 160, border: '12px solid #000', background: '#fff' }} />
              <p style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', margin: 0 }}>{String(fields.name ?? '')}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid #e774dd' }}>
              <ApplyInfoRow label="나이" value={String(fields.age ?? '')} placeholder="예) 1" onChange={(v) => setField?.('age', v)} type="number" />
              <ApplyInfoRow label="사망 날짜" value={String(fields.date ?? '')} placeholder="예) 2023-04-12" onChange={(v) => setField?.('date', v)} />
              <ApplyInfoRow label="사인" value={String(fields.deathReason ?? '사인 선택')} />
              <ApplyInfoRow label="상세 사인" value={String(fields.causeOfDeathDetails ?? '')} placeholder="상세 사인을 입력하세요..." onChange={(v) => setField?.('causeOfDeathDetails', v)} />
              <ApplyInfoRow label="애니메이션" value={String(fields.anime ?? '')} />
            </div>
          </div>
        </div>
      </div>
      <input
        type="text" placeholder="고인의 마지막 한마디를 입력하세요..."
        value={String(fields.phrase ?? '')}
        onChange={(e) => setField?.('phrase', e.target.value)}
        style={{ width: '80%', color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 16, border: 'none', background: '#ffeefd', outline: 'none' }}
      />
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: '0 16px', boxSizing: 'border-box' }}>
        <textarea
          value={String(fields.content ?? '')}
          onChange={(e) => setField?.('content', e.target.value)}
          placeholder="내용을 입력하세요..."
          style={{ width: '100%', minHeight: 140, padding: 8, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <Button label={submitLabel} onClick={onSubmit} />
        </div>
      </div>
    </div>
  );
}

function ApplyInfoRow({ label, value, placeholder, onChange, type = 'text' }: {
  label: string; value: string; placeholder?: string; onChange?: (val: string) => void; type?: string;
}) {
  return (
    <div style={{ display: 'flex', width: 220, alignItems: 'flex-start' }}>
      <div style={{
        width: 72, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center',
        border: '1px solid #e774dd', background: '#ffd3fb', color: '#fd51a7', fontFamily: 'Galmuri11', fontSize: 12,
      }}>{label}</div>
      <div style={{ flex: 1, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #e774dd' }}>
        {onChange ? (
          <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
            style={{ width: '100%', color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 12, border: 'none', background: 'transparent', outline: 'none' }} />
        ) : (
          <span style={{ color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 12 }}>{value || placeholder || ''}</span>
        )}
      </div>
    </div>
  );
}

// ===== COMMIT =====

export function MemorialCommitForm() {
  const data = usePduiData();
  const name = String(data.name ?? '');
  const setField = data._setField as ((key: string, val: string) => void) | undefined;
  const fields = data as Record<string, unknown>;
  const onSubmit = data._onSubmit as (() => void) | undefined;
  const submitLabel = String(data._submitLabel ?? '확인');

  return (
    <div style={{ display: 'flex', width: '100%', padding: '28px 24px 36px', flexDirection: 'column', alignItems: 'center', gap: '3.5rem', background: '#fff', overflow: 'auto', boxSizing: 'border-box', height: '100%' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, flex: 1 }}>
            <h1 style={{ fontFamily: 'Galmuri11', fontSize: 36, fontWeight: 400, color: '#2e2e2e', margin: 0 }}>{name}</h1>
            <p style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', margin: 0 }}>문서 수정 중</p>
          </div>
        </div>
      </div>
      <textarea
        value={String(fields.content ?? '')}
        onChange={(e) => setField?.('content', e.target.value)}
        placeholder="수정할 내용을 입력하세요..."
        style={{ width: '100%', minHeight: 300, padding: 12, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 16, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
        <Button label={submitLabel} onClick={onSubmit} />
      </div>
    </div>
  );
}

// ===== HISTORY =====

export function MemorialHistoryList() {
  const data = usePduiData();
  const items = (data._historyItems as Array<{
    userId: string; userName?: string; content: string; createdAt: string; state: string; prId: number;
  }>) ?? [];
  const onView = data._onViewHistory as ((idx: number) => void) | undefined;

  return (
    <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.length === 0 && (
        <div style={{ fontFamily: 'Galmuri11', color: '#888', textAlign: 'center', padding: 40 }}>수정 기록이 없습니다.</div>
      )}
      {items.map((item, idx) => (
        <div key={idx} style={{ background: '#fff', border: '1px solid #e774dd', padding: '8px 12px', cursor: 'pointer' }} onClick={() => onView?.(idx)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Galmuri11' }}>
            <span style={{ fontWeight: 700, color: '#e774dd' }}>{item.userName ?? item.userId}</span>
            <span style={{ fontSize: 12, color: '#888' }}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
          </div>
          <div style={{ fontFamily: 'Galmuri11', fontSize: 12, marginTop: 2 }}>{item.content.slice(0, 100)}{item.content.length > 100 ? '...' : ''}</div>
        </div>
      ))}
    </div>
  );
}

// ===== PR LIST =====

export function MemorialPRList() {
  const data = usePduiData();
  const items = (data._prItems as Array<{
    prId: number; userId: string; state: string; content: string; createdAt: string;
  }>) ?? [];
  const onMerge = data._onMerge as ((idx: number) => void) | undefined;
  const onReject = data._onReject as ((idx: number) => void) | undefined;
  const onView = data._onViewPR as ((idx: number) => void) | undefined;

  return (
    <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item, idx) => (
        <div key={idx} style={{ background: '#fff', border: '1px solid #e774dd', padding: '8px 12px' }}>
          <div style={{ cursor: 'pointer', fontWeight: 700, fontFamily: 'Galmuri11' }} onClick={() => onView?.(idx)}>PR #{item.prId} - {item.userId}</div>
          <div style={{ fontFamily: 'Galmuri11', fontSize: 12, color: '#888' }}>{item.state} | {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            {item.state === 'PENDING' && (<><Button label="병합" onClick={() => onMerge?.(idx)} /><Button label="거절" onClick={() => onReject?.(idx)} variant="secondary" /></>)}
          </div>
        </div>
      ))}
    </div>
  );
}

// ===== PR DETAIL =====

export function MemorialPRDetail() {
  const data = usePduiData();
  const prId = data._prId as number;
  const userId = String(data._prUserId ?? '');
  const content = String(data._prContent ?? '');
  const createdAt = String(data._prCreatedAt ?? '');
  const onPreview = data._onPreviewPR as (() => void) | undefined;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 700, marginBottom: 12 }}>수정 요청 #{prId} 상세보기</div>
      <div style={{ background: '#fff', border: '2px solid #e774dd', padding: 12, fontFamily: 'Galmuri11', fontSize: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>작성자</span><span>{userId}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>날짜</span><span>{createdAt ? new Date(createdAt).toLocaleString() : ''}</span></div>
        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{content}</div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>{onPreview && <Button label="미리보기" onClick={onPreview} />}</div>
    </div>
  );
}

// ===== CONFLICT =====

export function MemorialConflictEditor() {
  const data = usePduiData();
  const conflict = String(data._conflictContent ?? '');
  const edited = String(data._editedConflict ?? '');
  const onEdit = data._onConflictEdit as ((val: string) => void) | undefined;
  const onResolve = data._onResolve as (() => void) | undefined;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>충돌 해결</div>
      <div style={{ background: '#fff', border: '2px solid #e774dd', padding: 8, marginBottom: 8, fontFamily: 'Galmuri11', fontSize: 12 }}>
        {'<<<<<<< 기존 내용 / ======= / >>>>>>> 수정 내용'}
      </div>
      <textarea
        value={edited || conflict} onChange={(e) => onEdit?.(e.target.value)}
        style={{ width: '100%', height: 300, padding: 8, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 16, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}><Button label="해결 완료" onClick={onResolve} /></div>
    </div>
  );
}

// ===== BOW =====

export function MemorialBowSection() {
  const data = usePduiData();
  const bowCount = (data._bowCount as number) ?? 0;
  const remainClick = (data._remainClick as number) ?? 0;
  const canBow = data._canBow === true;
  const onBow = data._onBowClick as (() => void) | undefined;
  const mourners = (data._mourners as Array<{ name: string; bowCount: number }>) ?? [];
  const totalBow = (data._totalBow as number) ?? 0;

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 24, fontWeight: 700 }}>절 ({totalBow})</div>
      <div style={{ textAlign: 'center' }}>
        <Button label={canBow ? `절하기 (${remainClick}번 남음)` : '쿨타임 중...'} onClick={onBow} disabled={!canBow} style={{ minWidth: 200 }} />
      </div>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 16, fontWeight: 700 }}>내 절 횟수: {bowCount}</div>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 16, fontWeight: 700 }}>상주 목록</div>
      {mourners.map((m, idx) => (
        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', background: '#fff', border: '1px solid #e774dd', padding: '4px 8px', fontFamily: 'Galmuri11', fontSize: 12 }}>
          <span>{m.name}</span><span>{m.bowCount}회</span>
        </div>
      ))}
    </div>
  );
}

// ===== APPLICATION LIST =====

export function MemorialApplicationList() {
  const data = usePduiData();
  const items = (data._applicationItems as Array<{
    applicationId: number; userId: string; characterId: number; content: string; state: string; likes: number; createdAt: string; isLiked?: boolean;
  }>) ?? [];
  const onView = data._onViewApplication as ((idx: number) => void) | undefined;
  const onApprove = data._onApprove as ((idx: number) => void) | undefined;
  const onReject = data._onRejectApplication as ((idx: number) => void) | undefined;

  const getStateText = (s: string) => {
    if (s === 'APPROVED') return '승인됨';
    if (s === 'REJECTED') return '거절됨';
    return '대기 중';
  };

  const getStateColor = (s: string) => {
    if (s === 'APPROVED') return '#4CAF50';
    if (s === 'REJECTED') return '#F44336';
    return '#FF9800';
  };

  return (
    <div style={{ display: 'flex', height: '100%', padding: 12, background: '#ffd3fb', boxSizing: 'border-box', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', flex: '1 0 0', alignSelf: 'stretch', overflow: 'auto', background: '#fff', border: '1px solid #000', flexDirection: 'column' }}>
        <div style={{ display: 'flex', padding: '27px 23px', flexDirection: 'column', alignItems: 'center', gap: 40, flex: '1 0 0', width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 24, alignSelf: 'stretch' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, flex: '1 0 0' }}>
                <h2 style={{ color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 24, fontWeight: 400, margin: 0, lineHeight: 'normal' }}>추모관 신청 목록</h2>
                <p style={{ color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 14, margin: 0, lineHeight: 'normal' }}>대기 중인 모든 신청</p>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', padding: '10px 0', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 20, alignSelf: 'stretch' }}>
            <h3 style={{ alignSelf: 'stretch', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 18, fontWeight: 400, margin: 0, lineHeight: 'normal' }}>대기 중인 신청</h3>
            <div style={{ display: 'flex', padding: '0 12px', flexDirection: 'column', alignItems: 'flex-start', alignSelf: 'stretch' }}>
              <div style={{ display: 'flex', width: '100%', padding: '1px 0', flexDirection: 'column', alignItems: 'center', gap: 1, background: 'rgba(0,0,0,0.2)' }}>
                {items.length === 0 && (
                  <div style={{ color: '#666', fontFamily: 'Galmuri11', fontSize: 16, textAlign: 'center', padding: 40, width: '100%', background: '#fff' }}>대기 중인 신청이 없습니다.</div>
                )}
                {items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', padding: '12px 15px', alignItems: 'center', gap: 9, alignSelf: 'stretch', background: '#fff' }}>
                    <div style={{
                      width: 45, height: 45, backgroundColor: '#ffd3fb', backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0,
                    }} />
                    <div style={{ display: 'flex', padding: '0 7px', flexDirection: 'column', alignItems: 'flex-start', gap: 3, flex: 1 }}>
                      <div style={{ display: 'flex', padding: '5px 0', alignItems: 'flex-end', gap: 8 }}>
                        <span style={{ color: '#9a5a95', fontFamily: 'Galmuri11', fontSize: 12 }}>@{item.userId}</span>
                        <span style={{ color: '#dcafdd', fontFamily: 'Galmuri11', fontSize: 10 }}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                      <div style={{ display: 'flex', padding: '5px 0', alignItems: 'flex-end', gap: 8 }}>
                        <span style={{ color: getStateColor(item.state), fontFamily: 'Galmuri11', fontSize: 12 }}>{getStateText(item.state)}</span>
                        <button style={{ color: item.isLiked ? '#fd51a7' : '#e774dd', fontFamily: 'Galmuri11', fontSize: 12, background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                          {item.isLiked ? '♥' : '♡'} {item.likes}
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {item.state === 'PENDING' && (
                        <>
                          <button onClick={() => onApprove?.(idx)} style={{ color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 14, padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer' }}>승인</button>
                          <button onClick={() => onReject?.(idx)} style={{ color: '#999', fontFamily: 'Galmuri11', fontSize: 14, padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer' }}>거절</button>
                        </>
                      )}
                      <span onClick={() => onView?.(idx)} style={{ color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 16, padding: 10, cursor: 'pointer' }}>신청 내용 보기</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== APPLICATION VIEWER =====

export function MemorialApplicationViewer() {
  const data = usePduiData();
  const userId = String(data._appUserId ?? '');
  const characterId = data._appCharacterId as number;
  const content = String(data._appContent ?? '');
  const state = String(data._appState ?? '');
  const likes = (data._appLikes as number) ?? 0;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>추모관 신청 상세</div>
      <div style={{ background: '#fff', border: '2px solid #e774dd', padding: 12, fontFamily: 'Galmuri11' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>신청자</span><span>{userId}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>캐릭터 ID</span><span>{characterId}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>상태</span><span>{state}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>좋아요</span><span>{likes}</span></div>
        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{content}</div>
      </div>
    </div>
  );
}

// ===== TAB BAR =====

export function MemorialTabBar() {
  const data = usePduiData();
  const tabs = (data._tabs as string[]) ?? [];
  const activeTab = (data._activeTab as number) ?? 0;
  const onTab = data._onTab as ((idx: number) => void) | undefined;

  return (
    <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e774dd' }}>
      {tabs.map((tab, idx) => (
        <button key={idx} onClick={() => onTab?.(idx)} style={{
          padding: '6px 16px', border: 'none',
          background: idx === activeTab ? '#ffd3fb' : '#fff',
          fontFamily: 'Galmuri11', fontSize: 16, cursor: 'pointer',
          fontWeight: idx === activeTab ? 700 : 400,
          borderBottom: idx === activeTab ? '2px solid #e774dd' : 'none',
        }}>{tab}</button>
      ))}
    </div>
  );
}

// ===== LOADING =====

export function MemorialLoading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontFamily: 'Galmuri11', color: '#e774dd' }}>
      로딩 중...
    </div>
  );
}

// ===== ERROR =====

export function MemorialErrorMsg() {
  const data = usePduiData();
  const msg = String(data._error ?? '');
  if (!msg) return null;
  return <div style={{ color: '#e74c3c', fontFamily: 'Galmuri11', fontSize: 12, padding: '4px 16px' }}>{msg}</div>;
}
