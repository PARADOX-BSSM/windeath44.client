import type React from 'react';
import { usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../../widgets/tokens';
import { MemorialTitle } from './base';

const t = tokens;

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
