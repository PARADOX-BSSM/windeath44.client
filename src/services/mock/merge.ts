import DiffMatchPatch from 'diff-match-patch';

const [DELETE, INSERT] = [-1, 1];

/**
 * 서버 MemorialPullRequestService.compareContents와 같은 규칙.
 * 추가만 있거나 삭제만 있으면 그대로 병합할 수 있고, 기존 문장을 바꾼 곳이 있으면 충돌로 본다.
 */
export function compareContents(original: string, changed: string): { mergeable: boolean; conflict: string } {
  const dmp = new DiffMatchPatch();
  const diffs = dmp.diff_main(original, changed);
  dmp.diff_cleanupSemantic(diffs);

  let mergeable = true;
  let conflict = '';
  for (let i = 0; i < diffs.length; i++) {
    const [operation, text] = diffs[i];
    const next = diffs[i + 1];
    if (operation === DELETE && next?.[0] === INSERT) {
      mergeable = false;
      conflict += '\n\n>>>>>>>>>>>>>>>>>>>> original\n'
        + `${text}\n`
        + '>>>>>>>>>>>>>>>>>>>> changed\n'
        + `${next[1]}\n`
        + '<<<<<<<<<<<<<<<<<<<< end\n';
      i += 1;
      continue;
    }
    conflict += text;
  }
  return { mergeable, conflict };
}
