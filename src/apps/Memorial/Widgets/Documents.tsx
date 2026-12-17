import { useState } from 'react';
import { formatDateTime } from '../../../services/format';
import { Button } from '../../../widgets/Button';
import { useMemorialModel } from '../Script';
import type { PullRequestItem } from '../hooks/usePullRequests';
import { Article, Avatar, Badge, ContentEditor, DiffView, Empty, Loaded, userLabel } from './Common';

const STATES = {
  PENDING: ['wait', '확인 대기'],
  APPROVED: ['good', '현재 문서'],
  STORED: ['quiet', '이전 문서'],
  REJECTED: ['bad', '거절됨'],
  RESOLVED: ['quiet', '충돌 해결됨'],
} as const;

function StateBadge({ item }: { item: PullRequestItem }) {
  const [tone, label] = STATES[item.state];
  return <Badge tone={tone}>{label}</Badge>;
}

function DocumentTitle({ children }: { children: string }) {
  const { state } = useMemorialModel('detail');
  return (
    <header className="memorial-header">
      <div>
        <h1>{state.data?.character.name ?? ''}</h1>
        <p>{children}</p>
      </div>
    </header>
  );
}

function DocumentRow({ item, onOpen }: { item: PullRequestItem; onOpen: () => void }) {
  return (
    <button className="list-row" onClick={onOpen}>
      <Avatar src={item.author?.profile} />
      <span className="memorial-row-text">
        <strong>{userLabel(item.author, item.userId)}</strong>
        <small>{formatDateTime(item.updatedAt)}</small>
      </span>
      <StateBadge item={item} />
    </button>
  );
}

export function MemorialCommitForm() {
  const { ready, content, setContent, canSubmit, busy, submit } = useMemorialModel('commit');
  return (
    <>
      <DocumentTitle>문서 수정 중</DocumentTitle>
      <section className="memorial-section">
        {ready ? <ContentEditor value={content} onChange={setContent} /> : <Empty>불러오는 중...</Empty>}
        <div className="memorial-actions">
          <Button label={busy ? '보내는 중...' : '수정 요청 보내기'} onClick={submit} disabled={!canSubmit} />
        </div>
      </section>
    </>
  );
}

export function MemorialHistory() {
  const { state, history, openRevision } = useMemorialModel('pullRequests');
  return (
    <>
      <DocumentTitle>수정 기록</DocumentTitle>
      <section className="memorial-section">
        <Loaded state={state}>
          {() => (history.length === 0
            ? <Empty>수정 기록이 없습니다.</Empty>
            : history.map((item) => <DocumentRow key={item.memorialPullRequestId} item={item} onOpen={() => openRevision(item)} />))}
        </Loaded>
      </section>
    </>
  );
}

/** 바뀐 내용과 문서 전체를 번갈아 볼 수 있는 화면 */
function DocumentBody({ item }: { item: PullRequestItem }) {
  const { diff } = useMemorialModel('pullRequests');
  const [tab, setTab] = useState<'diff' | 'full'>('diff');
  return (
    <>
      <div className="memorial-document-meta">
        <Avatar src={item.author?.profile} />
        <strong>{userLabel(item.author, item.userId)}</strong>
        <small>{formatDateTime(item.updatedAt)}</small>
        <StateBadge item={item} />
      </div>
      <div className="memorial-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'diff'} onClick={() => setTab('diff')}>바뀐 내용</button>
        <button role="tab" aria-selected={tab === 'full'} onClick={() => setTab('full')}>문서 전체</button>
      </div>
      {tab === 'diff' ? <DiffView lines={diff} /> : <Article content={item.memorialCommit.content} />}
    </>
  );
}

export function MemorialRevision() {
  const { state, selected } = useMemorialModel('pullRequests');
  return (
    <>
      <DocumentTitle>수정 기록</DocumentTitle>
      <section className="memorial-section">
        <Loaded state={state}>{() => (selected ? <DocumentBody item={selected} /> : <Empty>기록을 찾을 수 없습니다.</Empty>)}</Loaded>
      </section>
    </>
  );
}

export function MemorialRequestList() {
  const { state, requests, openRequest } = useMemorialModel('pullRequests');
  return (
    <>
      <DocumentTitle>수정 요청</DocumentTitle>
      <section className="memorial-section">
        <Loaded state={state}>
          {() => (requests.length === 0
            ? <Empty>들어온 수정 요청이 없습니다.</Empty>
            : requests.map((item) => <DocumentRow key={item.memorialPullRequestId} item={item} onOpen={() => openRequest(item)} />))}
        </Loaded>
      </section>
    </>
  );
}

export function MemorialRequestDetail() {
  const { state, selected, canReview, hasConflict, busy, merge, reject, goConflict } = useMemorialModel('pullRequests');
  const conflicted = hasConflict.data?.hasConflicts ?? false;
  return (
    <>
      <DocumentTitle>수정 요청</DocumentTitle>
      <section className="memorial-section">
        <Loaded state={state}>
          {() => (selected ? (
            <>
              <DocumentBody item={selected} />
              {canReview && (
                <div className="memorial-actions">
                  {conflicted && <p>기존 문장을 바꾼 곳이 있어 어느 쪽을 쓸지 골라야 합니다.</p>}
                  {hasConflict.error && <p>{hasConflict.error}</p>}
                  <Button label="거절" onClick={reject} disabled={busy} />
                  {conflicted
                    ? <Button label="충돌 해결하기" onClick={goConflict} disabled={busy} />
                    : <Button label="문서에 반영" onClick={merge} disabled={busy || !hasConflict.data} />}
                </div>
              )}
            </>
          ) : <Empty>수정 요청을 찾을 수 없습니다.</Empty>)}
        </Loaded>
      </section>
    </>
  );
}

export function MemorialConflictEditor() {
  const { hasConflict, segments, choices, choose, busy, resolve } = useMemorialModel('pullRequests');
  const left = segments.filter((segment, i) => segment.type === 'conflict' && choices[i] == null).length;
  return (
    <>
      <DocumentTitle>충돌 해결</DocumentTitle>
      <section className="memorial-section">
        <Loaded state={hasConflict}>
          {() => (
            <div className="memorial-conflicts">
              {segments.map((segment, i) => (segment.type === 'text' ? <p key={i}>{segment.text.trim()}</p> : (
                <fieldset key={i}>
                  <legend>바뀐 문장</legend>
                  {([['기존', segment.original], ['수정', segment.changed]] as const).map(([label, text]) => (
                    <button key={label} aria-pressed={choices[i] === text} onClick={() => choose(i, text)}>
                      <small>{label}</small>{text}
                    </button>
                  ))}
                  {choices[i] != null && (
                    <label>
                      <small>최종 문장 (직접 고칠 수 있습니다)</small>
                      <textarea value={choices[i] ?? ''} onChange={(e) => choose(i, e.target.value)} />
                    </label>
                  )}
                </fieldset>
              )))}
            </div>
          )}
        </Loaded>
        <div className="memorial-actions">
          {left > 0 && <p>{left}곳을 더 골라주세요.</p>}
          <Button label="해결하고 반영" onClick={resolve} disabled={busy || !hasConflict.data || left > 0} />
        </div>
      </section>
    </>
  );
}

export function MemorialChiefList() {
  const { session } = useMemorialModel('context');
  const { state, visit, manage } = useMemorialModel('chief');
  return (
    <>
      <header className="memorial-header"><div><h1>내 추모관 관리</h1><p>상주로 있는 추모관입니다.</p></div></header>
      <section className="memorial-section">
        {!session.isLoggedIn ? <Empty>로그인 후 이용할 수 있습니다.</Empty> : (
          <Loaded state={state}>
            {(items) => (items.length === 0 ? <Empty>상주로 있는 추모관이 없습니다. 절을 많이 올리면 상주가 될 수 있습니다.</Empty> : items.map((item) => (
              <div key={item.memorialId} className="list-row">
                <img className="memorial-thumb" src={item.character?.imageUrl} alt="" />
                <span className="memorial-row-text">
                  <strong>{item.character?.name}</strong>
                  <small>절 {item.bowCount}회</small>
                </span>
                {item.pendingCount > 0 && <Badge tone="wait">확인 대기 {item.pendingCount}</Badge>}
                <button className="link-button" onClick={() => visit(item)}>방문</button>
                <button className="link-button" onClick={() => manage(item)}>수정 요청</button>
              </div>
            )))}
          </Loaded>
        )}
      </section>
    </>
  );
}
