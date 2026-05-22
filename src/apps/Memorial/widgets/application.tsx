import { usePduiData } from '@windeath44/core/pdui';

export function MemorialApplicationList() {
  const data = usePduiData();
  const items = (data._applicationItems as Array<{
    applicationId: number; userId: string; characterId: number; content: string; state: string; likes: number; createdAt: string; isLiked?: boolean;
  }>) ?? [];
  const onView = data._onViewApplication as ((idx: number) => void) | undefined;
  const onApprove = data._onApprove as ((idx: number) => void) | undefined;
  const onReject = data._onRejectApplication as ((idx: number) => void) | undefined;

  const getStateText = (s: string) => {
    if (s === 'APPROVED') return '승인됨';
    if (s === 'REJECTED') return '거절됨';
    return '대기 중';
  };

  const getStateColor = (s: string) => {
    if (s === 'APPROVED') return '#4CAF50';
    if (s === 'REJECTED') return '#F44336';
    return '#FF9800';
  };

  return (
    <div style={{ display: 'flex', height: '100%', padding: 12, background: '#ffd3fb', boxSizing: 'border-box', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', flex: '1 0 0', alignSelf: 'stretch', overflow: 'auto', background: '#fff', border: '1px solid #000', flexDirection: 'column' }}>
        <div style={{ display: 'flex', padding: '27px 23px', flexDirection: 'column', alignItems: 'center', gap: 40, flex: '1 0 0', width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 24, alignSelf: 'stretch' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, flex: '1 0 0' }}>
                <h2 style={{ color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 24, fontWeight: 400, margin: 0, lineHeight: 'normal' }}>추모관 신청 목록</h2>
                <p style={{ color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 14, margin: 0, lineHeight: 'normal' }}>대기 중인 모든 신청</p>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', padding: '10px 0', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 20, alignSelf: 'stretch' }}>
            <h3 style={{ alignSelf: 'stretch', color: '#2e2e2e', fontFamily: 'Galmuri11', fontSize: 18, fontWeight: 400, margin: 0, lineHeight: 'normal' }}>대기 중인 신청</h3>
            <div style={{ display: 'flex', padding: '0 12px', flexDirection: 'column', alignItems: 'flex-start', alignSelf: 'stretch' }}>
              <div style={{ display: 'flex', width: '100%', padding: '1px 0', flexDirection: 'column', alignItems: 'center', gap: 1, background: 'rgba(0,0,0,0.2)' }}>
                {items.length === 0 && (
                  <div style={{ color: '#666', fontFamily: 'Galmuri11', fontSize: 16, textAlign: 'center', padding: 40, width: '100%', background: '#fff' }}>대기 중인 신청이 없습니다.</div>
                )}
                {items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', padding: '12px 15px', alignItems: 'center', gap: 9, alignSelf: 'stretch', background: '#fff' }}>
                    <div style={{ width: 45, height: 45, backgroundColor: '#ffd3fb', backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                    <div style={{ display: 'flex', padding: '0 7px', flexDirection: 'column', alignItems: 'flex-start', gap: 3, flex: 1 }}>
                      <div style={{ display: 'flex', padding: '5px 0', alignItems: 'flex-end', gap: 8 }}>
                        <span style={{ color: '#9a5a95', fontFamily: 'Galmuri11', fontSize: 12 }}>@{item.userId}</span>
                        <span style={{ color: '#dcafdd', fontFamily: 'Galmuri11', fontSize: 10 }}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                      <div style={{ display: 'flex', padding: '5px 0', alignItems: 'flex-end', gap: 8 }}>
                        <span style={{ color: getStateColor(item.state), fontFamily: 'Galmuri11', fontSize: 12 }}>{getStateText(item.state)}</span>
                        <button style={{ color: item.isLiked ? '#fd51a7' : '#e774dd', fontFamily: 'Galmuri11', fontSize: 12, background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                          {item.isLiked ? '♥' : '♡'} {item.likes}
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {item.state === 'PENDING' && (
                        <>
                          <button onClick={() => onApprove?.(idx)} style={{ color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 14, padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer' }}>승인</button>
                          <button onClick={() => onReject?.(idx)} style={{ color: '#999', fontFamily: 'Galmuri11', fontSize: 14, padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer' }}>거절</button>
                        </>
                      )}
                      <span onClick={() => onView?.(idx)} style={{ color: '#e774dd', fontFamily: 'Galmuri11', fontSize: 16, padding: 10, cursor: 'pointer' }}>신청 내용 보기</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MemorialApplicationViewer() {
  const data = usePduiData();
  const userId = String(data._appUserId ?? '');
  const characterId = data._appCharacterId as number;
  const content = String(data._appContent ?? '');
  const state = String(data._appState ?? '');
  const likes = (data._appLikes as number) ?? 0;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: 'Galmuri11', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>추모관 신청 상세</div>
      <div style={{ background: '#fff', border: '2px solid #e774dd', padding: 12, fontFamily: 'Galmuri11' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>신청자</span><span>{userId}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>캐릭터 ID</span><span>{characterId}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>상태</span><span>{state}</span></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ fontWeight: 700, minWidth: 80, color: '#e774dd' }}>좋아요</span><span>{likes}</span></div>
        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{content}</div>
      </div>
    </div>
  );
}
