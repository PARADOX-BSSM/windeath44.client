import { usePduiData } from '@windeath44/core/pdui';
import { Button } from '../../../widgets/Button';

export function MemorialConflictEditor() {
  const data = usePduiData();
  const conflict = String(data._conflictContent ?? '');
  const edited = String(data._editedConflict ?? '');
  const onEdit = data._onConflictEdit as ((val: string) => void) | undefined;
  const onResolve = data._onResolve as (() => void) | undefined;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>충돌 해결</div>
      <div style={{ background: '#fff', border: '2px solid #e774dd', padding: 8, marginBottom: 8, fontFamily: 'Galmuri11', fontSize: 12 }}>
        {'<<<<<<< 기존 내용 / ======= / >>>>>>> 수정 내용'}
      </div>
      <textarea
        value={edited || conflict} onChange={(e) => onEdit?.(e.target.value)}
        style={{ width: '100%', height: 300, padding: 8, border: '2px solid #e774dd', fontFamily: 'Galmuri11', fontSize: 16, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}><Button label="해결 완료" onClick={onResolve} /></div>
    </div>
  );
}
