import { COMMENT_MAX_LENGTH, type CommentItem } from '../hooks/useComments';
import { Button } from '../../../widgets/Button';
import { useMemorialModel } from '../Script';
import { Avatar, Empty, Loaded, userLabel } from './Common';

function CommentInput({ value, onChange, onSubmit, submitLabel, placeholder, busy, onCancel, autoFocus }: {
  value: string; onChange: (value: string) => void; onSubmit: () => void; submitLabel: string;
  placeholder: string; busy: boolean; onCancel?: () => void; autoFocus?: boolean;
}) {
  return (
    <form className="memorial-comment-input" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <input
        aria-label={placeholder} value={value} placeholder={placeholder} maxLength={COMMENT_MAX_LENGTH} autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') onCancel?.(); }}
      />
      <small>{value.length}/{COMMENT_MAX_LENGTH}</small>
      <button type="submit" className="link-button" disabled={busy || !value.trim()}>{submitLabel}</button>
      {onCancel && <button type="button" className="link-button" onClick={onCancel}>취소</button>}
    </form>
  );
}

function Comment({ comment, isReply = false }: { comment: CommentItem; isReply?: boolean }) {
  const model = useMemorialModel('comments');
  const { editing, replyTo, busy } = model;
  const { commentId } = comment;

  return (
    <li className={isReply ? 'memorial-comment reply' : 'memorial-comment'}>
      <Avatar src={comment.author?.profile} />
      <div>
        <div className="memorial-comment-meta">
          <strong>{userLabel(comment.author, comment.userId)}</strong>
          <small>{comment.createdAt}</small>
        </div>
        {editing?.id === commentId ? (
          <CommentInput
            value={editing.content} onChange={(content) => model.setEditing({ id: commentId, content })}
            onSubmit={model.saveEdit} onCancel={() => model.setEditing(null)}
            submitLabel="저장" placeholder="추모글 수정" busy={busy} autoFocus
          />
        ) : <p>{comment.content}</p>}
        <div className="memorial-comment-actions">
          <button className="link-button" aria-pressed={comment.isLiked} aria-label={`좋아요 ${comment.likes}`} onClick={() => model.toggleLike(comment)}>
            {comment.isLiked ? '♥' : '♡'} {comment.likes}
          </button>
          {!isReply && <button className="link-button" onClick={() => model.setReplyTo(comment)}>답글</button>}
          {comment.isMine && editing?.id !== commentId && (
            <>
              <button className="link-button" onClick={() => model.setEditing({ id: commentId, content: comment.content })}>수정</button>
              <button className="link-button" onClick={() => model.remove(comment)}>삭제</button>
            </>
          )}
        </div>
        {comment.children.length > 0 && (
          <ul>{comment.children.map((child) => <Comment key={child.commentId} comment={child} isReply />)}</ul>
        )}
        {replyTo?.commentId === commentId && (
          <CommentInput
            value={model.replyInput} onChange={model.setReplyInput} onSubmit={model.reply} onCancel={() => model.setReplyTo(null)}
            submitLabel="답글" placeholder="답글을 입력하세요." busy={busy} autoFocus
          />
        )}
      </div>
    </li>
  );
}

export function MemorialComments() {
  const detail = useMemorialModel('detail');
  const model = useMemorialModel('comments');
  if (!detail.state.data) return null;
  return (
    <section className="memorial-section">
      <h2>추모글</h2>
      {model.canWrite ? (
        <CommentInput
          value={model.input} onChange={model.setInput} onSubmit={model.write}
          submitLabel="남기기" placeholder="추모글을 입력하세요." busy={model.busy}
        />
      ) : (
        <div className="memorial-comment-input">
          <button className="link-button" onClick={model.requireLogin}>로그인하고 추모글 남기기</button>
        </div>
      )}
      <Loaded state={model.state}>
        {({ items, hasNext }) => (items.length === 0 ? <Empty>아직 추모글이 없습니다. 첫 추모글을 남겨주세요.</Empty> : (
          <>
            <ul className="memorial-comments">{items.map((comment) => <Comment key={comment.commentId} comment={comment} />)}</ul>
            {hasNext && <Button label="더보기" onClick={model.loadMore} disabled={model.state.loading} style={{ width: '100%' }} />}
          </>
        ))}
      </Loaded>
    </section>
  );
}
