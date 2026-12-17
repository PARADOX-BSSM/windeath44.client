import { useCallback, useEffect, useRef, useState } from 'react';
import { describeApiError } from './api/errors';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string;
  reload: () => void;
}

/**
 * key가 바뀌면 처음부터 다시 불러오고, revision만 바뀌면 보던 내용을 둔 채 새로 고친다.
 * key가 null이면 불러오지 않는다.
 */
export function useAsync<T>(
  load: () => Promise<T>,
  key: string | null,
  fallbackMessage: string,
  revision: number | string = 0,
): AsyncState<T> {
  const [state, setState] = useState<{ key: string | null; data: T | null; loading: boolean; error: string }>(
    { key: null, data: null, loading: false, error: '' },
  );
  const [attempt, setAttempt] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    if (key === null) return;
    let current = true;
    setState((prev) => ({ key, data: prev.key === key ? prev.data : null, loading: true, error: '' }));
    loadRef.current().then(
      (data) => { if (current) setState({ key, data, loading: false, error: '' }); },
      (error: unknown) => {
        if (current) setState((prev) => ({ ...prev, loading: false, error: describeApiError(error, fallbackMessage) }));
      },
    );
    return () => { current = false; };
  }, [key, revision, attempt, fallbackMessage]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  // key가 막 바뀐 첫 렌더에서 이전 항목의 내용이 비치지 않게 한다.
  const fresh = state.key === key;
  return {
    data: fresh ? state.data : null,
    loading: key !== null && (!fresh || state.loading),
    error: fresh ? state.error : '',
    reload,
  };
}

export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
