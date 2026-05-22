import type React from 'react';
import { tokens } from '../../../widgets/tokens';

const t = tokens;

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
