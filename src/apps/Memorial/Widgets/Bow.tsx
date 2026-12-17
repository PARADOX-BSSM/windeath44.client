import { Button } from '../../../widgets/Button';
import { tokens } from '../../../widgets/tokens';
import { useMemorialModel } from '../Script';
import { Avatar, Loaded } from './Common';

const pad = (value: number) => String(value).padStart(2, '0');

function formatRemaining(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}

export function MemorialBow() {
  const { state } = useMemorialModel('detail');
  const { mourners, mine, isLoggedIn, phase, step, justFinished, remaining, bow } = useMemorialModel('bow');

  let message = '절은 두 번 올립니다.';
  if (phase === 'bowing') message = '절을 올리는 중입니다...';
  else if (justFinished) message = '마음을 전했습니다.';
  else if (phase === 'waiting') message = '절은 24시간마다 한 번 올릴 수 있습니다.';
  else if (step > 0) message = '한 번 더 올려주세요.';

  return (
    <Loaded state={state}>
      {({ character, memorial }) => (
        <div className="memorial-bow">
          <div className="memorial-bow-scene">
            <div className={phase === 'bowing' ? 'bowing' : undefined}>
              <div className="memorial-bow-portrait">
                <img src={character.imageUrl} alt={`${character.name}의 영정`} />
                <img src="/assets/memorial/ribbon.svg" alt="" />
              </div>
              <img className="memorial-bow-table" src="/assets/memorial/table.svg" alt="" />
            </div>
          </div>
          <div className="memorial-bow-side" style={{ boxShadow: tokens.shadow.windowFrame }}>
            <h1>故 {character.name}</h1>
            <p className="memorial-bow-total">지금까지 <strong>{memorial.bowCount}</strong>번의 절을 받았습니다.</p>
            <Button
              label={phase === 'waiting' ? formatRemaining(remaining) : `절 올리기 (${step}/2)`}
              onClick={bow}
              disabled={phase !== 'ready'}
              style={{ width: '100%', padding: '12px 0' }}
            />
            <p role="status" className="memorial-bow-message">{message}</p>
            <h2>상주</h2>
            <Loaded state={mourners}>
              {(list) => (
                <ol>
                  {list.map((mourner) => (
                    <li key={mourner.userId}><Avatar src={mourner.profile} /><span>{mourner.name}</span><small>{mourner.bowCount}회</small></li>
                  ))}
                </ol>
              )}
            </Loaded>
            <p className="memorial-bow-mine">
              {!isLoggedIn && '로그인하면 절을 올릴 수 있습니다.'}
              {isLoggedIn && mine && (mine.curruntBowRanking
                ? `내 절 ${mine.bowCount}회 · ${mine.curruntBowRanking}위`
                : '아직 올린 절이 없습니다.')}
            </p>
          </div>
        </div>
      )}
    </Loaded>
  );
}
