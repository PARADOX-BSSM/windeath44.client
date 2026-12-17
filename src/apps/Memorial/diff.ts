import DiffMatchPatch from 'diff-match-patch';

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

export function diffLines(before: string, after: string): DiffLine[] {
  const dmp = new DiffMatchPatch();
  // 마지막 줄에 줄바꿈이 없으면 같은 줄도 다르게 비교된다.
  const { chars1, chars2, lineArray } = dmp.diff_linesToChars_(`${before}\n`, `${after}\n`);
  const diffs = dmp.diff_main(chars1, chars2, false);
  dmp.diff_charsToLines_(diffs, lineArray);
  return diffs.flatMap(([operation, text]) => {
    const type = operation === 0 ? 'same' : operation === 1 ? 'added' : 'removed';
    return text.replace(/\n$/, '').split('\n').map((line): DiffLine => ({ type, text: line }));
  });
}

export type ConflictSegment =
  | { type: 'text'; text: string }
  | { type: 'conflict'; original: string; changed: string };

const CONFLICT = /\n\n>{20} original\n([\s\S]*?)\n>{20} changed\n([\s\S]*?)\n<{20} end\n/g;

/** 서버가 내려준 충돌 표기(diffContent)를 선택할 수 있는 조각으로 나눈다. */
export function parseConflict(diffContent: string): ConflictSegment[] {
  const segments: ConflictSegment[] = [];
  let last = 0;
  for (const match of diffContent.matchAll(CONFLICT)) {
    if (match.index > last) segments.push({ type: 'text', text: diffContent.slice(last, match.index) });
    segments.push({ type: 'conflict', original: match[1], changed: match[2] });
    last = match.index + match[0].length;
  }
  if (last < diffContent.length) segments.push({ type: 'text', text: diffContent.slice(last) });
  return segments;
}
