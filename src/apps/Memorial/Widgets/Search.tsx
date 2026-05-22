import type React from 'react';
import { usePduiData, defaultRegistry } from '@windeath44/core/pdui';
import { tokens } from '../../../widgets/tokens';

const t = tokens;

function SearchFilters() {
  const data = usePduiData();
  const searchName = String(data._searchName ?? '');
  const searchAni = String(data._searchAni ?? '');
  const searchDeath = String(data._searchDeath ?? '모두');
  const deathReasons = (data._searchDeathReasons as string[]) ?? [];
  const onNameChange = data._onSearchNameChange as ((val: string) => void) | undefined;
  const onAniChange = data._onSearchAniChange as ((val: string) => void) | undefined;
  const onDeathChange = data._onSearchDeathChange as ((val: string) => void) | undefined;

  const inputStyle: React.CSSProperties = {
    width: 250,
    padding: '4px 8px',
    fontFamily: 'Galmuri11',
    fontSize: 16,
    border: 'none',
    background: '#fff',
    boxShadow: t.shadow.inset,
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      padding: 16,
      background: '#ffd3fb',
      boxShadow: t.shadow.windowFrame,
      minWidth: 260,
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>이름</label>
        <input type="text" value={searchName} onChange={(e) => onNameChange?.(e.target.value)} placeholder="캐릭터 이름" style={inputStyle} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>애니메이션</label>
        <input type="text" value={searchAni} onChange={(e) => onAniChange?.(e.target.value)} placeholder="애니메이션 이름" style={inputStyle} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontFamily: 'Galmuri11', fontSize: 14, color: '#2e2e2e' }}>사인</label>
        <select value={searchDeath} onChange={(e) => onDeathChange?.(e.target.value)} style={inputStyle}>
          {deathReasons.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </div>
  );
}

function SearchResultList() {
  const data = usePduiData();
  const searchResults = (data._searchResults as Array<{ characterId: number; name: string; imageUrl: string; animeId: number }>) ?? [];
  const searchMemorials = (data._searchMemorials as Array<{ memorialId: number; characterId: number }>) ?? [];
  const searchLoading = data._searchLoading === true;
  const onViewMemorial = data._onViewMemorial as ((characterId: number) => void) | undefined;

  const filteredResults = searchResults.filter((char) =>
    searchMemorials.some((m) => m.characterId === char.characterId),
  );

  if (searchLoading) {
    return <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Galmuri11', color: '#e774dd' }}>검색 중...</div>;
  }
  if (filteredResults.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Galmuri11', color: '#888' }}>검색 결과가 없습니다.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 }}>
      {filteredResults.map((char) => (
        <div
          key={char.characterId}
          onClick={() => onViewMemorial?.(char.characterId)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            padding: '12px 16px',
            background: '#fff',
            borderBottom: '1px solid #dcafdd',
            cursor: 'pointer',
            boxSizing: 'border-box',
            minWidth: 0,
          }}
        >
          <div style={{
            width: 47,
            height: 47,
            flexShrink: 0,
            background: char.imageUrl ? `url(${char.imageUrl})` : '#eee',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
          }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 6px', minWidth: 0 }}>
            <span style={{ fontFamily: 'Galmuri11', fontSize: 16, color: '#9a5a95', userSelect: 'none' }}>{char.name}</span>
            <span style={{ fontFamily: 'Galmuri11', fontSize: 12, color: '#e774dd', userSelect: 'none' }}>캐릭터 ID: {char.characterId}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SearchPagination() {
  const data = usePduiData();
  const searchPage = (data._searchPage as number) ?? 1;
  const searchMaxPage = (data._searchMaxPage as number) ?? 1;
  const onPageChange = data._onSearchPageChange as ((page: number) => void) | undefined;

  const btnStyle = (selected: boolean, hidden?: boolean): React.CSSProperties => ({
    width: 32,
    height: 32,
    display: hidden ? 'none' : 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Galmuri11',
    fontSize: 16,
    background: selected ? '#ffbbf5' : '#ffd3fb',
    border: 'none',
    cursor: 'pointer',
    boxShadow: selected ? t.shadow.buttonDown : t.shadow.buttonUp,
  });

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 8 }}>
      <button style={btnStyle(false)} onClick={() => onPageChange?.(1)}>1</button>
      <span style={{ fontFamily: 'Galmuri11', color: '#888' }}>...</span>
      <button style={btnStyle(searchPage === 1, searchPage === 1)} onClick={() => onPageChange?.(searchPage - 1)} disabled={searchPage === 1}>{searchPage - 1}</button>
      <button style={btnStyle(true)}>{searchPage}</button>
      <button style={btnStyle(false, searchPage === searchMaxPage)} onClick={() => onPageChange?.(searchPage + 1)} disabled={searchPage === searchMaxPage}>{searchPage + 1}</button>
      <span style={{ fontFamily: 'Galmuri11', color: '#888' }}>...</span>
      <button style={btnStyle(false)} onClick={() => onPageChange?.(searchMaxPage)}>{searchMaxPage}</button>
    </div>
  );
}

function SearchStatusBar() {
  const data = usePduiData();
  const searchResults = (data._searchResults as Array<{ characterId: number }>) ?? [];
  const searchMemorials = (data._searchMemorials as Array<{ memorialId: number; characterId: number }>) ?? [];
  const filteredCount = searchResults.filter((char) =>
    searchMemorials.some((m) => m.characterId === char.characterId),
  ).length;

  return (
    <div style={{ marginTop: 6, borderTop: '1px solid #808080', borderLeft: '1px solid #808080', flexShrink: 0 }}>
      <div style={{
        borderRight: '1px solid #ffffff',
        borderBottom: '1px solid #ffffff',
        background: t.color.darkPrimary,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        paddingLeft: 4,
        fontFamily: 'Galmuri11',
        fontSize: 14,
        color: '#2e2e2e',
        height: 24,
      }}>
        {filteredCount}개체
      </div>
    </div>
  );
}

// Register all search widgets
defaultRegistry.register('SearchFilters', SearchFilters as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('SearchResultList', SearchResultList as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('SearchPagination', SearchPagination as React.ComponentType<Record<string, unknown>>);
defaultRegistry.register('SearchStatusBar', SearchStatusBar as React.ComponentType<Record<string, unknown>>);
