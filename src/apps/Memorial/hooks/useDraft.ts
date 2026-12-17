import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 편집 화면에 들어올 때 원본으로 한 번만 채운다.
 * 편집하는 동안 다른 창에서 원본이 바뀌어도 쓰던 내용을 덮어쓰지 않는다.
 */
export function useDraft(active: boolean, source: string | undefined) {
  const [draft, setDraft] = useState<{ original: string; value: string } | null>(null);
  const seeded = useRef(false);

  useEffect(() => {
    if (!active) {
      seeded.current = false;
      setDraft(null);
    } else if (!seeded.current && source !== undefined) {
      seeded.current = true;
      setDraft({ original: source, value: source });
    }
  }, [active, source]);

  const setValue = useCallback((value: string) => setDraft((prev) => (prev ? { ...prev, value } : prev)), []);
  const value = draft?.value ?? '';
  return { value, setValue, ready: draft !== null, changed: draft !== null && value.trim() !== draft.original.trim() };
}
