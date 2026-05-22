import { usePduiData } from '@windeath44/core/pdui';
import { parseCustomContent } from '../parseCustomContent';

function formatDate(dateString: string) {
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

export function MemorialViewerHeader() {
  const data = usePduiData();
  const name = String(data.name ?? '');
  const updatedAt = String(data.updatedAt ?? '');
  const onHistory = data._onHistory as (() => void) | undefined;
  const onEdit = data._onEdit as (() => void) | undefined;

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
                <span style={{ cursor: 'pointer', color: c.isLiked ? 'red' : '#888', fontSize: 10 }} onClick={() => onLike?.(idx)}>&#10084; {c.likes}</span>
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
