import { usePduiData } from '@windeath44/core/pdui';
import { Button } from '../../../widgets/Button';

export function MemorialCommitForm() {
  const data = usePduiData();
  const name = String(data.name ?? '');
  const setField = data._setField as ((key: string, val: string) => void) | undefined;
  const fields = data as Record<string, unknown>;
  const onSubmit = data._onSubmit as (() => void) | undefined;
  const submitLabel = String(data._submitLabel ?? '확인');

  return (
    <div style={{ display: 'flex', width: '100%', padding: '28px 24px 36px', flexDirection: 'column', alignItems: 'center', gap: '3.5rem', background: '#fff', overflow: 'auto', boxSizing: 'border-box', height: '100%' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, flex: 1 }}>
            <h1 style={{ fontFamily: 'Galmuri11', fontSize: 36, fontWeight: 400, color: '#2e2e2e', margin: 0 }}>{name}</h1>
            <p style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', margin: 0 }}>문서 수정 중</p>
          </div>
        </div>
      </div>
      <textarea
        value={String(fields.content ?? '')}
        onChange={(e) => setField?.('content', e.target.value)}
        placeholder="수정할 내용을 입력하세요..."
        style={{ width: '100%', minHeight: 300, padding: 12, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 16, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
        <Button label={submitLabel} onClick={onSubmit} />
      </div>
    </div>
  );
}
