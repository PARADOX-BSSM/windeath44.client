import type React from 'react';
import { tokens } from '../../widgets/tokens';

const t = tokens;

export const btnStyle: React.CSSProperties = {
  width: 80,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'Galmuri11',
  fontSize: 14,
  background: '#ffd3fb',
  border: 'none',
  cursor: 'pointer',
  boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #fff, inset -2px -2px 0 0 #dcafdd, inset 2px 2px 0 0 #ffbbf5',
};

export interface AlertPayload {
  text: string;
  icon?: string;
  showCancel?: boolean;
}

export function AlertModal({ text, icon, onConfirm, onCancel }: {
  text: string;
  icon?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%',
      gap: 20,
      background: t.color.lightPrimary,
      padding: '24px 32px',
      fontFamily: 'Galmuri11',
      fontSize: 16,
      boxSizing: 'border-box',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        gap: 24,
        width: '100%',
        flex: 1,
      }}>
        {icon && (
          <img src={icon} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} />
        )}
        <p style={{
          color: '#2e2e2e',
          fontSize: 16,
          fontFamily: 'Galmuri11',
          wordWrap: 'break-word',
          margin: 0,
          flex: 1,
        }}>
          {text}
        </p>
      </div>
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 12,
        width: '100%',
      }}>
        <button style={btnStyle} onClick={onConfirm}>확인</button>
        <button style={btnStyle} onClick={onCancel}>취소</button>
      </div>
      <button
        onClick={onCancel}
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          width: 24,
          height: 24,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'Galmuri11',
          fontSize: 16,
          color: '#2e2e2e',
        }}
      >
        ✕
      </button>
    </div>
  );
}
