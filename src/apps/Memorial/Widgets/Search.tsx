import type { ReactNode } from 'react';
import { DEATH_REASONS } from '../../../data/deathReasons';
import { Button } from '../../../widgets/Button';
import { tokens } from '../../../widgets/tokens';
import { useMemorialModel } from '../Script';
import { Empty, Loaded } from './Common';

export function MemorialSearchLayout({ children }: { children?: ReactNode }) {
  return <div className="memorial-search">{children}</div>;
}

export function MemorialSearchFilters() {
  const { filters, setFilter, reset, isFiltered } = useMemorialModel('search');
  return (
    <div className="memorial-search-filters" style={{ boxShadow: tokens.shadow.windowFrame }}>
      <label>
        이름
        <input value={filters.name} onChange={(e) => setFilter('name', e.target.value)} placeholder="캐릭터 이름" />
      </label>
      <label>
        애니메이션
        <input value={filters.anime} onChange={(e) => setFilter('anime', e.target.value)} placeholder="애니메이션 이름" />
      </label>
      <label>
        사인(死因)
        <select value={filters.deathReason} onChange={(e) => setFilter('deathReason', e.target.value)}>
          <option value="">모두</option>
          {DEATH_REASONS.map((reason) => <option key={reason}>{reason}</option>)}
        </select>
      </label>
      <Button label="조건 지우기" onClick={reset} disabled={!isFiltered} />
    </div>
  );
}

export function MemorialSearchResults() {
  const { result, page, pageCount, setPage, open } = useMemorialModel('search');
  return (
    <div className="memorial-search-results">
      <div className="memorial-search-list" style={{ opacity: result.loading && result.data ? 0.6 : 1 }}>
        <Loaded state={result}>
          {({ items }) => (items.length === 0 ? <Empty>검색 결과가 없습니다.</Empty> : items.map((item) => (
            <button key={item.memorialId} className="list-row" onClick={() => open(item)}>
              <img className="memorial-thumb" src={item.character.imageUrl} alt="" />
              <span className="memorial-row-text">
                <strong>{item.character.name}</strong>
                <small>{item.animeName} · {item.character.deathReason}</small>
              </span>
              <span className="memorial-row-side">절 {item.character.bowCount}회</span>
            </button>
          )))}
        </Loaded>
      </div>
      {pageCount > 1 && (
        <nav className="memorial-pages" aria-label="페이지">
          {Array.from({ length: pageCount }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === pageCount || Math.abs(n - page) <= 2)
            .map((n, i, shown) => (
              <span key={n}>
                {i > 0 && n - shown[i - 1] > 1 && '…'}
                <button
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => setPage(n)}
                  style={{ boxShadow: n === page ? tokens.shadow.buttonDown : tokens.shadow.buttonUp }}
                >
                  {n}
                </button>
              </span>
            ))}
        </nav>
      )}
      <div className="memorial-status">{result.data ? `${result.data.total}개체` : '검색 중...'}</div>
    </div>
  );
}
