import { usePduiData } from '@windeath44/core/pdui';
import { Button } from '../../../widgets/Button';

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
            {item.state === 'PENDING' && (
              <>
                <Button label="병합" onClick={() => onMerge?.(idx)} />
                <Button label="거절" onClick={() => onReject?.(idx)} variant="secondary" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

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
