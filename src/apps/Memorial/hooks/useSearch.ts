import { useCallback, useState } from 'react';
import { useAsync, useDebounced, type AsyncState } from '../../../services/useAsync';
import { SEARCH_PAGE_SIZE, searchMemorials, type SearchFilters, type SearchItem } from '../api';
import type { MemorialContext } from './context';

const EMPTY: SearchFilters = { name: '', anime: '', deathReason: '' };

export interface SearchModel {
  filters: SearchFilters;
  setFilter: (key: keyof SearchFilters, value: string) => void;
  reset: () => void;
  isFiltered: boolean;
  page: number;
  pageCount: number;
  setPage: (page: number) => void;
  result: AsyncState<{ total: number; items: SearchItem[] }>;
  open: (item: SearchItem) => void;
}

export function useSearch({ nav, revision, openWindow }: MemorialContext): SearchModel {
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const query = useDebounced(filters);
  const key = nav.location.view === 'search' ? JSON.stringify([query, page]) : null;
  const result = useAsync(() => searchMemorials(query, page), key, '추모관을 검색하지 못했습니다.', revision);

  const setFilter = useCallback((name: keyof SearchFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  }, []);

  return {
    filters,
    setFilter,
    reset: () => { setFilters(EMPTY); setPage(1); },
    isFiltered: Object.values(filters).some(Boolean),
    page,
    pageCount: Math.max(1, Math.ceil((result.data?.total ?? 0) / SEARCH_PAGE_SIZE)),
    setPage,
    result,
    open: ({ memorialId, character }) => openWindow(`${character.name}의 추모관`, { view: 'viewer', memorialId }),
  };
}
