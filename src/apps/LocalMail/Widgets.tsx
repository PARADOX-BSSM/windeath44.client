import { useState } from 'react';
import type { LocalMail } from '../../services/mail/localMail';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';

const t = tokens;

export function MailView({ mail, onClose }: { mail: LocalMail; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mail.value ?? '');
      setCopied(true);
    } catch { /* 권한이 없으면 화면의 값을 직접 선택해 복사할 수 있다 */ }
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 10, height: '100%', padding: 14, overflowY: 'auto',
      background: t.color.lightPrimary, fontFamily: t.font.family, fontSize: 13, color: t.color.black,
    }}>
      <div style={{ flexShrink: 0, overflowWrap: 'anywhere' }}>
        <div style={{ fontSize: 16 }}>{mail.subject}</div>
        <div style={{ marginTop: 4, color: '#8a4d86' }}>받는 사람: {mail.to}</div>
      </div>
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
        padding: 10, background: t.color.white, boxShadow: t.shadow.inset, textAlign: 'center', wordBreak: 'keep-all',
      }}>
        <span>{mail.body}</span>
        {mail.value && (
          <strong data-testid="local-mail-value" style={{ fontSize: 22, letterSpacing: 2, color: '#c2389f', userSelect: 'text' }}>
            {mail.value}
          </strong>
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexShrink: 0 }}>
        {mail.value && <Button label={copied ? '복사됨' : '복사'} onClick={copy} style={{ fontSize: 13, padding: '5px 18px' }} />}
        <Button label="닫기" onClick={onClose} style={{ fontSize: 13, padding: '5px 18px' }} />
      </div>
    </div>
  );
}
