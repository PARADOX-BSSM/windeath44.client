import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import type React from 'react';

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
  fontFamily: "'Galmuri11', sans-serif",
  fontSize: 16,
  color: tokens.color.primary,
  padding: 12,
};

function RecentMemorials() {
  const data = usePduiData();
  const items = data._recentMemorials as MemorialItem[] | undefined;

  if (!data._isLoggedIn) return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  if (data._loading) return <div style={msgStyle}>로딩 중...</div>;
  if (!items || items.length === 0) return <div style={msgStyle}>방문한 추모관이 없습니다.</div>;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img src="/assets/apps/memorial.svg" alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} draggable={false} />
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>
            {item.name}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChiefMemorials() {
  const data = usePduiData();
  const items = data._chiefMemorials as ChiefMemorialItem[] | undefined;

  if (!data._isLoggedIn) return <div style={msgStyle}>로그인 후 이용할 수 있습니다.</div>;
  if (data._loading) return <div style={msgStyle}>로딩 중...</div>;
  if (!items || items.length === 0) return <div style={msgStyle}>상주 추모관이 없습니다.</div>;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'default' }}>
          <img
            src={item.characterImage || '/assets/apps/memorial.svg'}
            alt=""
            style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4 }}
            draggable={false}
          />
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 12, color: '#2e2e2e', textAlign: 'center', maxWidth: 54, lineHeight: 1.3 }}>
            {item.characterName || item.name}
          </span>
        </div>
      ))}
    </div>
  );
}

function AuthButton({ style, onClick }: { style?: React.CSSProperties; onClick?: () => void }) {
  const data = usePduiData();
  const label = data._isLoggedIn ? '로그아웃' : '로그인';
  return <Button label={label} onClick={onClick} style={style} />;
}

let _registered = false;
export function registerMyComputerWidgets() {
  if (_registered) return;
  _registered = true;
  defaultRegistry.register('RecentMemorials', RecentMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('ChiefMemorials', ChiefMemorials as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthButton', AuthButton as React.ComponentType<Record<string, unknown>>);
}
