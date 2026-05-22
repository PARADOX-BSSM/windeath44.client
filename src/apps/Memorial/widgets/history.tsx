import { usePduiData } from '@windeath44/core/pdui';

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
