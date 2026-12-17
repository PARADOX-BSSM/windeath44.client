import { render } from '@testing-library/react';
import { diffLines, parseConflict } from './diff';
import { parseLaunchArgs } from './Views';
import { parseContent, toYoutubeEmbed } from './Widgets/parseContent';
import { CharacterProfile } from './Widgets/Common';
import type { CharacterData } from '../../services/api/anime';
import { compareContents } from '../../services/mock/merge';

const show = (content: string) => render(<div>{parseContent(content).nodes}</div>).container;

describe('본문 문법', () => {
  it('목차에 번호를 매기고 문단 안의 강조를 살린다', () => {
    const { headings } = parseContent('<목차>생애</목차>\n<목차>작별</목차>');
    expect(headings).toEqual(['생애', '작별']);

    const view = show('<목차>생애</목차>\n앞 <강조>중요</강조> 뒤');
    expect(view.querySelector('h3')).toHaveTextContent('1. 생애');
    expect(view.querySelector('p')).toHaveTextContent('앞 중요 뒤');
    expect(view.querySelector('p b')).toHaveTextContent('중요');
  });

  it('사진은 http(s)와 사이트 안의 주소만, 폭은 px와 %만 받는다', () => {
    const image = show('<사진 {50%}>https://example.com/a.png</사진>').querySelector('img');
    expect(image).toHaveAttribute('src', 'https://example.com/a.png');
    expect(image).toHaveStyle({ width: '50%' });
    for (const src of ['javascript:alert(1)', '//evil.example/a.png', 'data:text/html,x']) {
      expect(show(`<사진 {50%}>${src}</사진>`).querySelector('img')).toBeNull();
    }
    expect(show('<사진 {calc(1px)}>/a.png</사진>').querySelector('img')).toHaveStyle({ width: '100%' });
  });

  it('동영상은 유튜브만 넣을 수 있다', () => {
    const embed = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
    expect(toYoutubeEmbed('https://youtu.be/dQw4w9WgXcQ?t=3')).toBe(embed);
    expect(toYoutubeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(embed);
    expect(toYoutubeEmbed('https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(toYoutubeEmbed('아무 글')).toBeNull();
  });

  it('HTML은 태그가 아니라 글자로 보여준다', () => {
    const view = show('<img src=x onerror=alert(1)>');
    expect(view.querySelector('img')).toBeNull();
    expect(view).toHaveTextContent('<img src=x onerror=alert(1)>');
  });
});

describe('문서 비교', () => {
  it('줄 단위로 바뀐 곳을 표시한다', () => {
    expect(diffLines('가\n나\n다', '가\n라\n다\n마')).toEqual([
      { type: 'same', text: '가' },
      { type: 'removed', text: '나' },
      { type: 'added', text: '라' },
      { type: 'same', text: '다' },
      { type: 'added', text: '마' },
    ]);
  });

  it('로컬 서버의 충돌 표기에서 어느 한쪽을 고르면 원래 문서가 된다', () => {
    const original = '첫 줄\n낡은 LP를 좋아했다.\n끝';
    const changed = '첫 줄\n아버지의 LP를 좋아했다.\n끝';
    const { conflict, mergeable } = compareContents(original, changed);
    expect(mergeable).toBe(false);

    const segments = parseConflict(conflict);
    const pick = (side: 'original' | 'changed') =>
      segments.map((segment) => (segment.type === 'text' ? segment.text : segment[side])).join('');
    expect(segments.some((segment) => segment.type === 'conflict')).toBe(true);
    expect(pick('original')).toBe(original);
    expect(pick('changed')).toBe(changed);
  });
});

describe('실행 인자', () => {
  it('알 수 없는 화면은 메뉴로 보내고 숫자가 아닌 id는 버린다', () => {
    expect(parseLaunchArgs(undefined)).toEqual({ view: 'menu' });
    expect(parseLaunchArgs({ view: '없는 화면', memorialId: 1 })).toEqual({ view: 'menu' });
    expect(parseLaunchArgs({ view: 'viewer', memorialId: 3 })).toMatchObject({ view: 'viewer', memorialId: 3 });
    expect(parseLaunchArgs({ view: 'viewer', memorialId: '3' }).memorialId).toBeUndefined();
  });
});

describe('인물 정보', () => {
  const character: CharacterData = {
    characterId: 1, animeId: 100, name: '인물', deathReason: '병사(病死)', imageUrl: '', bowCount: 0,
    age: 20, saying: '안녕', state: 'MEMORIALIZING', deathOfDay: '2020-01-01',
  };
  const ageOf = (age: number | null) => {
    const view = render(<CharacterProfile character={{ ...character, age }} />).container;
    const row = [...view.querySelectorAll('.memorial-info > div')].find((div) => div.querySelector('dt')?.textContent === '나이');
    return row?.querySelector('dd')?.textContent;
  };

  it('나이를 향년으로 보여주고, 알려지지 않았으면 미상이라고 쓴다', () => {
    expect(ageOf(20)).toBe('향년 20세');
    expect(ageOf(null)).toBe('미상');
  });
});
