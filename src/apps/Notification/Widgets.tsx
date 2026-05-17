import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';
import type React from 'react';
import type { NotificationData } from '../../services/api/notification';

const registerWidgets = () => {
  defaultRegistry.register('NotificationList', NotificationList as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('NotificationDetail', NotificationDetail as React.ComponentType<Record<string, unknown>>);
};
registerWidgets();

const t = tokens;

function formatDate(dateString: string) {
  const d = new Date(dateString);
  const Y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? '오후' : '오전';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `등록일 ${Y}-${M}-${D}. ${ampm} ${h}:${m}`;
}

function NotificationList() {
  const data = usePduiData();
  const notifications = (data.notifications || []) as NotificationData[];
  const loading = data.loading as boolean;
  const onSelect = data.selectItem as ((index: number) => void) | undefined;

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '100%', height: '100%',
        fontFamily: t.font.family, fontSize: 14, color: '#999',
      }}>
        불러오는 중...
      </div>
    );
  }

  if (notifications.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflowY: 'auto' }}>
      {notifications.map((notification, index) => (
        <div
          key={notification.notification_id}
          onClick={() => onSelect?.(index)}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
            alignSelf: 'stretch', padding: '16px 20px',
            borderBottom: '1px solid #e0e0e0', background: '#fff',
            cursor: 'pointer', transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = '#f9f9f9'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = '#fff'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12 }}>
            <h3 style={{
              color: t.color.black, fontFamily: t.font.family, fontSize: 18,
              fontWeight: 400, flex: 1, margin: 0,
            }}>
              {notification.title}
            </h3>
            <span style={{ color: '#999', fontFamily: t.font.family, fontSize: 12, whiteSpace: 'nowrap' }}>
              {formatDate(notification.created_at)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function NotificationDetail() {
  const data = usePduiData();
  const notifications = (data.notifications || []) as NotificationData[];
  const selectedIndex = data.selectedIndex as number;
  const onBack = data.selectItem as ((v: unknown) => void) | undefined;
  // goList 핸들러를 통해 뒤로가기 (selectedIndex를 -1로 set 후 view를 list로)
  const goListHandler = (data as any).goList as (() => void) | undefined;

  const notification = notifications[selectedIndex];
  if (!notification) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: 16, borderBottom: '1px solid #e0e0e0' }}>
        <button
          onClick={() => goListHandler?.()}
          style={{
            color: '#e774dd', fontFamily: t.font.family, fontSize: 16,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          }}
        >
          ← 목록으로
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {notification.is_image ? (
          <>
            <img
              src={notification.content}
              alt={notification.title}
              style={{ width: '100%', height: 'auto', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
            />
            <p style={{
              color: '#999', fontFamily: t.font.family, fontSize: 12,
              padding: '16px 24px', margin: '16px 0 0 0', borderTop: '1px solid #e0e0e0',
            }}>
              {formatDate(notification.created_at)}
            </p>
          </>
        ) : (
          <>
            <h2 style={{
              color: t.color.black, fontFamily: t.font.family, fontSize: 24,
              padding: '24px 24px 0 24px', margin: 0, fontWeight: 400,
            }}>
              {notification.title}
            </h2>
            <p style={{
              color: t.color.black, fontFamily: t.font.family, fontSize: 16,
              padding: 24, margin: 0, lineHeight: 1.5, whiteSpace: 'pre-wrap',
            }}>
              {notification.content}
            </p>
            <p style={{
              color: '#999', fontFamily: t.font.family, fontSize: 12,
              padding: '16px 24px 24px', margin: '16px 0 0 0', borderTop: '1px solid #e0e0e0',
            }}>
              {formatDate(notification.created_at)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
