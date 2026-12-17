import { useId, useRef, useState, type ReactNode } from 'react';
import type { AnimeData, CharacterData } from '../../../services/api/anime';
import { DEFAULT_PROFILE } from '../../../data/profile';
import type { AsyncState } from '../../../services/useAsync';
import { Button } from '../../../widgets/Button';
import { useMemorialModel } from '../Script';
import type { DiffLine } from '../diff';
import { parseContent } from './parseContent';

// ── 창의 틀 ──

export function MemorialContainer({ children }: { children?: ReactNode }) {
  return <div className="memorial">{children}</div>;
}

export function MemorialScrollView({ children }: { children?: ReactNode }) {
  return <div className="memorial-scroll">{children}</div>;
}

export function MemorialNavBar() {
  const { nav } = useMemorialModel('context');
  return (
    <div className="memorial-nav">
      {nav.canGoBack && <button className="link-button" onClick={nav.back}>← 뒤로</button>}
    </div>
  );
}

// ── 상태 표시 ──

export function Empty({ children }: { children?: ReactNode }) {
  return <div className="memorial-empty">{children}</div>;
}

/** 불러오는 중과 실패를 같은 모양으로 보여준다. 새로 고치는 동안에는 보던 내용을 그대로 둔다. */
export function Loaded<T>({ state, children }: { state: AsyncState<T>; children: (data: T) => ReactNode }) {
  if (state.data !== null) return <>{children(state.data)}</>;
  if (state.error) {
    return <Empty><span>{state.error}</span><Button label="다시 시도" onClick={state.reload} /></Empty>;
  }
  return <Empty>불러오는 중...</Empty>;
}

export function Badge({ tone, children }: { tone: 'wait' | 'good' | 'bad' | 'quiet'; children?: ReactNode }) {
  return <span className={`memorial-badge ${tone}`}>{children}</span>;
}

export function Avatar({ src }: { src?: string }) {
  return <img className="memorial-avatar" src={src || DEFAULT_PROFILE} alt="" />;
}

export const userLabel = (user: { name: string } | undefined, userId: string) => user?.name ?? `@${userId}`;

// ── 캐릭터 정보 ──

export function Portrait({ src, name }: { src?: string; name?: string }) {
  return (
    <figure className="memorial-portrait">
      {src ? <img src={src} alt={name ? `${name}의 영정` : ''} /> : <div />}
      {name && <figcaption>{name}</figcaption>}
    </figure>
  );
}

export function InfoTable({ rows }: { rows: ReadonlyArray<readonly [string, ReactNode]> }) {
  return (
    <dl className="memorial-info">
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

export function CharacterProfile({ character, anime, action, children }: {
  character: CharacterData; anime?: AnimeData; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="memorial-profile">
      <blockquote>{character.saying}</blockquote>
      <div className="memorial-profile-side">
        <Portrait src={character.imageUrl} name={character.name} />
        <InfoTable rows={[
          ['나이', character.age === null ? '미상' : `향년 ${character.age}세`],
          ['사망 날짜', character.deathOfDay],
          ['사인(死因)', character.deathReason],
          ['상세 사인', character.causeOfDeathDetails || '-'],
          ['애니메이션', anime?.name ?? '-'],
        ]} />
        {action}
      </div>
      <div className="memorial-profile-body">{children}</div>
    </div>
  );
}

// ── 본문 ──

export function Article({ content }: { content: string }) {
  const prefix = useId();
  const { nodes, headings } = parseContent(content, prefix);
  return (
    <article className="memorial-article">
      {headings.length > 1 && (
        <nav aria-label="목차">
          {headings.map((heading, i) => (
            <button key={i} className="link-button" onClick={() => document.getElementById(`${prefix}-${i + 1}`)?.scrollIntoView({ block: 'start' })}>
              {i + 1}. {heading}
            </button>
          ))}
        </nav>
      )}
      {nodes}
    </article>
  );
}

const TOOLS = [
  { label: '목차', before: '<목차>', after: '</목차>', sample: '제목' },
  { label: '강조', before: '<강조>', after: '</강조>', sample: '강조할 문장' },
  { label: '줄 띄우기', before: '\n<다음 />\n', after: '', sample: '' },
  { label: '사진', before: '<사진 {60%}>', after: '</사진>', sample: 'https://' },
  { label: '동영상', before: '<동영상>', after: '</동영상>', sample: '유튜브 주소' },
];

/** 선택한 글을 문법 태그로 감싸주는 도구 모음과 미리보기가 있는 본문 편집기 */
export function ContentEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [preview, setPreview] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  const insert = ({ before, after, sample }: typeof TOOLS[number]) => {
    const area = ref.current;
    if (!area) return;
    const { selectionStart: start, selectionEnd: end } = area;
    const body = value.slice(start, end) || sample;
    onChange(value.slice(0, start) + before + body + after + value.slice(end));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(start + before.length, start + before.length + body.length);
    });
  };

  return (
    <div className="memorial-editor">
      <div className="memorial-editor-tools">
        {TOOLS.map((tool) => (
          <button key={tool.label} className="memorial-tool" disabled={preview} onClick={() => insert(tool)}>{tool.label}</button>
        ))}
        <button className="memorial-tool" aria-pressed={preview} style={{ marginLeft: 'auto' }} onClick={() => setPreview(!preview)}>
          {preview ? '편집하기' : '미리보기'}
        </button>
      </div>
      {preview
        ? <div className="memorial-editor-preview">{value.trim() ? <Article content={value} /> : <Empty>작성한 내용이 없습니다.</Empty>}</div>
        : <textarea ref={ref} aria-label="본문" value={value} onChange={(e) => onChange(e.target.value)} placeholder="본문을 입력하세요." />}
    </div>
  );
}

const MARKS = { same: ' ', added: '+', removed: '-' } as const;

export function DiffView({ lines }: { lines: DiffLine[] }) {
  if (lines.every((line) => line.type === 'same')) return <Empty>바뀐 내용이 없습니다.</Empty>;
  return (
    <div className="memorial-diff">
      {lines.map((line, i) => (
        <div key={i} className={line.type}><span>{MARKS[line.type]}</span>{line.text || ' '}</div>
      ))}
    </div>
  );
}
