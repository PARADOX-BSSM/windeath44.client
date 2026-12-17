import { Fragment, type ReactNode } from 'react';

/**
 * 추모글 본문 문법
 *   <목차>제목</목차>  <강조>문장</강조>  <다음 />  <사진 {폭}>주소</사진>  <동영상>유튜브 주소</동영상>
 */
const BLOCK = /<목차>(.*?)<\/목차>|<사진\s*\{(.*?)\}>(.*?)<\/사진>|<동영상>(.*?)<\/동영상>|<다음\s*\/>/g;
const EMPHASIS = /<강조>(.*?)<\/강조>/g;
const YOUTUBE_ID = /^[\w-]{6,20}$/;

export interface ParsedContent {
  nodes: ReactNode[];
  headings: string[];
}

/** 유튜브 주소만 허용한다. 그 밖의 주소를 iframe에 넣으면 아무 페이지나 끼워 넣을 수 있다. */
export function toYoutubeEmbed(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  let id: string | null | undefined;
  if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean).pop();
  else if (host === 'youtube.com') id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
  return id && YOUTUBE_ID.test(id) ? `https://www.youtube.com/embed/${id}` : null;
}

const toImageUrl = (value: string) => (/^(https?:\/\/|\/(?!\/))/.test(value.trim()) ? value.trim() : null);
const toImageWidth = (value: string) => value.trim().match(/^\d{1,4}(px|%)$/)?.[0] ?? '100%';

function parseInline(line: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(EMPHASIS)) {
    nodes.push(line.slice(last, match.index), <b key={match.index}>{match[1]}</b>);
    last = match.index + match[0].length;
  }
  nodes.push(line.slice(last));
  return nodes;
}

function parseParagraphs(text: string, offset: number): ReactNode[] {
  return text.split('\n').flatMap((line, i) => (
    line.trim() ? [<p key={`p-${offset}-${i}`}>{parseInline(line)}</p>] : []
  ));
}

export function parseContent(content: string, anchorPrefix = 'section'): ParsedContent {
  const nodes: ReactNode[] = [];
  const headings: string[] = [];
  let last = 0;

  for (const match of content.matchAll(BLOCK)) {
    const [tag, heading, width, image, video] = match;
    const key = `b-${match.index}`;
    nodes.push(...parseParagraphs(content.slice(last, match.index), last));
    last = match.index + tag.length;

    if (heading !== undefined) {
      headings.push(heading);
      nodes.push(<h3 key={key} id={`${anchorPrefix}-${headings.length}`}>{headings.length}. {heading}</h3>);
    } else if (image !== undefined) {
      const src = toImageUrl(image);
      nodes.push(src
        ? <img key={key} src={src} alt="" style={{ width: toImageWidth(width) }} />
        : <p key={key} className="memorial-invalid">사진 주소를 확인해주세요.</p>);
    } else if (video !== undefined) {
      const src = toYoutubeEmbed(video);
      nodes.push(src
        ? <iframe key={key} src={src} title="동영상" allowFullScreen />
        : <p key={key} className="memorial-invalid">유튜브 주소만 넣을 수 있습니다.</p>);
    } else {
      nodes.push(<Fragment key={key}><br /></Fragment>);
    }
  }
  nodes.push(...parseParagraphs(content.slice(last), last));
  return { nodes, headings };
}
