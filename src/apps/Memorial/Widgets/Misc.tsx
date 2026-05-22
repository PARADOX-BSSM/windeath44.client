import { usePduiData } from '@windeath44/core/pdui';

export function MemorialTabBar() {
  const data = usePduiData();
  const tabs = (data._tabs as string[]) ?? [];
  const activeTab = (data._activeTab as number) ?? 0;
  const onTab = data._onTab as ((idx: number) => void) | undefined;

  return (
    <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e774dd' }}>
      {tabs.map((tab, idx) => (
        <button key={idx} onClick={() => onTab?.(idx)} style={{
          padding: '6px 16px', border: 'none',
          background: idx === activeTab ? '#ffd3fb' : '#fff',
          fontFamily: 'Galmuri11', fontSize: 16, cursor: 'pointer',
          fontWeight: idx === activeTab ? 700 : 400,
          borderBottom: idx === activeTab ? '2px solid #e774dd' : 'none',
        }}>{tab}</button>
      ))}
    </div>
  );
}

export function MemorialLoading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontFamily: 'Galmuri11', color: '#e774dd' }}>
      로딩 중...
    </div>
  );
}

export function MemorialErrorMsg() {
  const data = usePduiData();
  const msg = String(data._error ?? '');
  if (!msg) return null;
  return <div style={{ color: '#e74c3c', fontFamily: 'Galmuri11', fontSize: 12, padding: '4px 16px' }}>{msg}</div>;
}
