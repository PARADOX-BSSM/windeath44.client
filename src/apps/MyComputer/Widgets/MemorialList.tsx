import { usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../../widgets/tokens';
import { Button } from '../../../widgets/Button';
import type React from 'react';

const t = tokens;

interface MemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
}

interface ChiefMemorialItem {
  memorialId: number;
  name: string;
  characterId: number;
  characterName?: string;
  characterImage?: string;
}

const msgStyle: React.CSSProperties = {
  fontFamily: t.font.family,
  fontSize: 16,
  color: '#2e2e2e',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  textAlign: 'center',
  padding: 20,
  width: '100%',
  boxSizing: 'border-box',
};

function msg(text: string) {
  return <div style={msgStyle}>{text}</div>;
}

const inputsWrapper: React.CSSProperties = {
  margin: '1px 0 0 1px',
  width: '100%',
  maxWidth: '100%',
  height: '100%',
  padding: 8,
  outline: 'none',
  borderColor: '#dcafdd',
  borderStyle: 'solid',
  borderWidth: '1.8px',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
  overflowY: 'auto',
  overflowX: 'hidden',
  flexWrap: 'wrap',
};

const inputsListWrapper: React.CSSProperties = {
  margin: '1px 0 0 1px',
  width: '100%',
  maxWidth: '100%',
  height: '100%',
  outline: 'none',
  borderColor: '#dcafdd',
  borderStyle: 'solid',
  borderWidth: '1.8px',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
  overflowY: 'auto',
  overflowX: 'hidden',
  flexWrap: 'wrap',
};

export function RecentMemorials() {
  const data = usePduiData();
  const items = data._recentMemorials as MemorialItem[] | undefined;
  const hasNext = data._hasNextTracing as boolean;
  const loadMore = data._loadMoreTracing as (() => void) | undefined;

  if (!data._isLoggedIn) return <div style={{ ...inputsWrapper }}>{msg('로그인 후 이용할 수 있습니다.')}</div>;
  if (data._loading) return <div style={{ ...inputsWrapper }}>{msg('로딩 중...')}</div>;
  if (!items || items.length === 0) return <div style={{ ...inputsWrapper }}>{msg('방문한 추모관이 없습니다.')}</div>;

  return (
    <div style={{ ...inputsWrapper, display: 'flex', gap: 24 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img src="/assets/apps/memorial.svg" alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
          <span style={{ fontFamily: t.font.family, fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>
            {item.name}
          </span>
        </div>
      ))}
      {hasNext && (
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '4px 0' }}>
          <Button label="더보기" onClick={loadMore} style={{ width: '100%' }} />
        </div>
      )}
    </div>
  );
}

export function ChiefMemorials() {
  const data = usePduiData();
  const items = data._chiefMemorials as ChiefMemorialItem[] | undefined;

  if (!data._isLoggedIn) return <div style={{ ...inputsListWrapper }}>{msg('로그인 후 이용할 수 있습니다.')}</div>;
  if (data._loading) return <div style={{ ...inputsListWrapper }}>{msg('로딩 중...')}</div>;
  if (!items || items.length === 0) return <div style={{ ...inputsListWrapper }}>{msg('상주 추모관이 없습니다.')}</div>;

  return (
    <div style={{ ...inputsListWrapper, display: 'flex', flexDirection: 'column' }}>
      {items.map((item) => (
        <div
          key={item.memorialId}
          style={{
            display: 'flex',
            padding: '12px 16px',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#fff',
            borderBottom: '1px solid #000',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <img
              src={item.characterImage || '/assets/apps/memorial.svg'}
              alt=""
              style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
              draggable={false}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontFamily: t.font.family, fontSize: 14, color: '#2e2e2e', fontWeight: 600 }}>
                {item.characterName || item.name}의 추모관
              </span>
              <span style={{ fontFamily: t.font.family, fontSize: 11, color: '#666' }}>
                추모관 ID: {item.memorialId}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <Button label="방문" style={{ width: 60, fontSize: 12 } as React.CSSProperties} />
            <Button label="수정 요청 관리" style={{ width: 120, fontSize: 12 } as React.CSSProperties} />
          </div>
        </div>
      ))}
    </div>
  );
}