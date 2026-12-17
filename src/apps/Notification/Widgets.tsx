import type React from 'react';
import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { formatDateTime } from '../../services/format';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import type { NotificationModel } from './Script';

const t = tokens;
const useModel = () => usePduiData().notification as NotificationModel;

function NotificationList() {
  const { items, status, select, reload } = useModel();

  if (status !== 'ready' || items.length === 0) {
    const text = { loading: '불러오는 중...', error: '공지사항을 불러오지 못했습니다.', ready: '등록된 공지사항이 없습니다.' }[status];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, height: '100%', color: '#6b5b6a' }}>
        {text}
        {status === 'error' && <Button label="다시 시도" onClick={reload} />}
      </div>
    );
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      {items.map((item) => (
        <button key={item.notification_id} className="list-row" onClick={() => select(item)}>
          <span style={{ flex: 1, fontSize: 16, wordBreak: 'keep-all' }}>{item.title}</span>
          <span style={{ color: '#6b5b6a', fontSize: 12, whiteSpace: 'nowrap' }}>{formatDateTime(item.created_at)}</span>
        </button>
      ))}
    </div>
  );
}

function NotificationDetail() {
  const { selected, goList } = useModel();
  if (!selected) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', color: t.color.black }}>
      <div style={{ padding: '10px 14px', borderBottom: `1px solid ${t.color.darkPrimary}` }}>
        <button className="link-button" onClick={goList}>← 목록으로</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: '18px 22px 0' }}>
          <h2 style={{ fontSize: 20, fontWeight: 400, wordBreak: 'keep-all' }}>{selected.title}</h2>
          <p style={{ marginTop: 6, fontSize: 12, color: '#6b5b6a' }}>등록일 {formatDateTime(selected.created_at)}</p>
        </div>
        {selected.is_image
          ? <img src={selected.content} alt={selected.title} style={{ display: 'block', width: '100%', marginTop: 14 }} />
          : <p style={{ padding: '16px 22px 22px', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'keep-all' }}>{selected.content}</p>}
      </div>
    </div>
  );
}

defaultRegistry.register('NotificationList', NotificationList as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('NotificationDetail', NotificationDetail as React.ComponentType<Record<string, unknown>>);
