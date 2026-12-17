import { useEffect, useRef } from 'react';
import { useBackHandler } from '../../services/window/backStack';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';

const t = tokens;

export function AlertModal({ text, icon, confirmLabel, cancelLabel, onClose }: {
  text: string;
  icon: string;
  confirmLabel: string;
  cancelLabel?: string;
  onClose: (confirmed: boolean) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useBackHandler(1, () => onClose(false));

  // 열리자마자 Enter·Esc로 닫을 수 있게 확인 버튼에 포커스를 준다.
  useEffect(() => { rootRef.current?.querySelector('button')?.focus(); }, []);

  return (
    <div
      ref={rootRef}
      role="alertdialog"
      aria-label={text}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(false); }}
      style={{
        display: 'flex', flexDirection: 'column', gap: 16, height: '100%', padding: '20px 24px',
        background: t.color.lightPrimary, fontFamily: t.font.family, color: t.color.black,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <img src={icon} alt="" style={{ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 }} />
        <p style={{ flex: 1, fontSize: 16, lineHeight: 1.5, whiteSpace: 'pre-line', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
          {text}
        </p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <Button label={confirmLabel} onClick={() => onClose(true)} />
        {cancelLabel && <Button label={cancelLabel} onClick={() => onClose(false)} />}
      </div>
    </div>
  );
}
