import type { ReactNode } from 'react';
import { formatDateTime } from '../../../services/format';
import { Button } from '../../../widgets/Button';
import { useMemorialModel } from '../Script';
import { Article, Avatar, CharacterProfile, Loaded } from './Common';

export function MemorialHeader() {
  const { state, isChief, pendingCount, goHistory, goEdit, goRequests } = useMemorialModel('detail');
  if (!state.data) return null;
  const { character, memorial } = state.data;
  return (
    <header className="memorial-header">
      <div>
        <h1>{character.name}</h1>
        <p>최근 수정: {formatDateTime(memorial.updatedAt)}</p>
      </div>
      {isChief && <button className="link-button" onClick={goRequests}>수정 요청{pendingCount > 0 && ` (${pendingCount})`}</button>}
      <button className="link-button" onClick={goHistory}>기록</button>
      <button className="link-button" onClick={goEdit}>문서 수정</button>
    </header>
  );
}

export function MemorialProfile({ children }: { children?: ReactNode }) {
  const { state, openBow } = useMemorialModel('detail');
  return (
    <Loaded state={state}>
      {({ character, anime, memorial }) => (
        <CharacterProfile
          character={character} anime={anime}
          action={<Button label={`절 하러가기 (${memorial.bowCount})`} onClick={openBow} style={{ width: '100%' }} />}
        >
          {children}
        </CharacterProfile>
      )}
    </Loaded>
  );
}

export function MemorialArticle() {
  const { state } = useMemorialModel('detail');
  if (!state.data) return null;
  const { memorial, chiefs } = state.data;
  return (
    <>
      <h2>본문</h2>
      <Article content={memorial.content} />
      {chiefs.length > 0 && (
        <div className="memorial-chiefs">
          상주
          {chiefs.map((chief) => <span key={chief.userId}><Avatar src={chief.profile} />{chief.name}</span>)}
        </div>
      )}
    </>
  );
}
