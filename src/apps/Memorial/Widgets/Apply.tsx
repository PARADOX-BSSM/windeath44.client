import { usePduiData } from '@windeath44/core/pdui';
import { Button } from '../../../widgets/Button';

function ApplyInfoRow({ label, value, placeholder, onChange, type = 'text' }: {
  label: string; value: string; placeholder?: string; onChange?: (val: string) => void; type?: string;
}) {
  return (
    <div style={{ display: 'flex', width: 220, alignItems: 'flex-start' }}>
      <div style={{
        width: 72, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center',
        border: '1px solid #e774dd', background: '#ffd3fb', color: '#fd51a7', fontFamily: 'Galmuri11', fontSize: 12,
      }}>{label}</div>
      <div style={{ flex: 1, padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #e774dd' }}>
        {onChange ? (
          <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
            style={{ width: '100%', color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 12, border: 'none', background: 'transparent', outline: 'none' }} />
        ) : (
          <span style={{ color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 12 }}>{value || placeholder || ''}</span>
        )}
      </div>
    </div>
  );
}

export function MemorialApplyForm() {
  const data = usePduiData();
  const userName = String(data._userName ?? 'guest');
  const setField = data._setField as ((key: string, val: string) => void) | undefined;
  const fields = data as Record<string, unknown>;
  const onSubmit = data._onSubmit as (() => void) | undefined;
  const submitLabel = String(data._submitLabel ?? '추모관 신청하기');

  return (
    <div style={{ display: 'flex', width: '100%', padding: '16px 16px 24px', flexDirection: 'column', alignItems: 'center', gap: '2rem', background: '#fff', overflow: 'auto', boxSizing: 'border-box', height: '100%' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, flex: 1 }}>
            <input
              type="text" placeholder="이름을 입력해주세요..."
              value={String(fields.name ?? '')}
              onChange={(e) => setField?.('name', e.target.value)}
              style={{ width: '100%', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 24, border: 'none', outline: 'none', background: 'none' }}
            />
            <p style={{ fontFamily: 'Galmuri11', fontSize: 12, color: '#2e2e2e', margin: 0 }}>문서 수정 중</p>
          </div>
          <p style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#e774dd', margin: 0 }}>@{userName}의 요청</p>
        </div>
        <div style={{ display: 'flex', width: '100%', padding: '6px 4px', justifyContent: 'center', alignItems: 'center', background: '#fff' }}>
          <div style={{ display: 'flex', padding: '4px 8px', justifyContent: 'flex-end', alignItems: 'center', gap: 8, background: '#ffeefd' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 128, height: 160, border: '12px solid #000', background: '#fff' }} />
              <p style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#2e2e2e', margin: 0 }}>{String(fields.name ?? '')}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid #e774dd' }}>
              <ApplyInfoRow label="나이" value={String(fields.age ?? '')} placeholder="예) 1" onChange={(v) => setField?.('age', v)} type="number" />
              <ApplyInfoRow label="사망 날짜" value={String(fields.date ?? '')} placeholder="예) 2023-04-12" onChange={(v) => setField?.('date', v)} />
              <ApplyInfoRow label="사인" value={String(fields.deathReason ?? '사인 선택')} />
              <ApplyInfoRow label="상세 사인" value={String(fields.causeOfDeathDetails ?? '')} placeholder="상세 사인을 입력하세요..." onChange={(v) => setField?.('causeOfDeathDetails', v)} />
              <ApplyInfoRow label="애니메이션" value={String(fields.anime ?? '')} />
            </div>
          </div>
        </div>
      </div>
      <input
        type="text" placeholder="고인의 마지막 한마디를 입력하세요..."
        value={String(fields.phrase ?? '')}
        onChange={(e) => setField?.('phrase', e.target.value)}
        style={{ width: '80%', color: '#2e2e2e', textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 16, border: 'none', background: '#ffeefd', outline: 'none' }}
      />
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: '0 16px', boxSizing: 'border-box' }}>
        <textarea
          value={String(fields.content ?? '')}
          onChange={(e) => setField?.('content', e.target.value)}
          placeholder="내용을 입력하세요..."
          style={{ width: '100%', minHeight: 140, padding: 8, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <Button label={submitLabel} onClick={onSubmit} />
        </div>
      </div>
    </div>
  );
}
