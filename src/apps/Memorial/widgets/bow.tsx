import { usePduiData } from '@windeath44/core/pdui';
import { Button } from '../../../widgets/Button';

export function MemorialBowSection() {
  const data = usePduiData();
  const bowCount = (data._bowCount as number) ?? 0;
  const remainClick = (data._remainClick as number) ?? 0;
  const canBow = data._canBow === true;
  const onBow = data._onBowClick as (() => void) | undefined;
  const mourners = (data._mourners as Array<{ name: string; bowCount: number }>) ?? [];
  const totalBow = (data._totalBow as number) ?? 0;

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ textAlign: 'center', fontFamily: 'Galmuri11', fontSize: 24, fontWeight: 700 }}>절 ({totalBow})</div>
      <div style={{ textAlign: 'center' }}>
        <Button label={canBow ? `절하기 (${remainClick}번 남음)` : '쿨타임 중...'} onClick={onBow} disabled={!canBow} style={{ minWidth: 200 }} />
      </div>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 16, fontWeight: 700 }}>내 절 횟수: {bowCount}</div>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 16, fontWeight: 700 }}>상주 목록</div>
      {mourners.map((m, idx) => (
        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', background: '#fff', border: '1px solid #e774dd', padding: '4px 8px', fontFamily: 'Galmuri11', fontSize: 12 }}>
          <span>{m.name}</span><span>{m.bowCount}회</span>
        </div>
      ))}
    </div>
  );
}
