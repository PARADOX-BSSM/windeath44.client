import { Button } from '../../widgets/Button';
import { useMobileHome, type MemorialLink } from './Script';
import { useHistoryBack } from './useHistoryBack';

export const appManifest = {
  id: 'app.mobile-home',
  name: 'MobileHome',
  displayName: '모바일 홈',
  version: '1.0.0',
  kind: 'app' as const,
  renderMode: 'shell' as const,
  shellRole: 'mobile-home',
  priority: 'critical' as const,
  autoStart: true,
  dependencies: ['app.discover', 'service.authorization'],
  get component() { return MobileHome; },
};

/** 휴대폰에서 바탕화면·작업표시줄을 대신하는 첫 화면. 앱은 이 위에 전체 화면 창으로 열린다. */
export function MobileHome() {
  const home = useMobileHome();
  useHistoryBack();

  return (
    <main className="mobile-home">
      <div className="mobile-home-bar">
        <img src="/assets/system/heart.svg" alt="" />
        <span>최애의 사인</span>
      </div>
      <div className="mobile-home-body">
        <header>
          <h1>최애의 사인</h1>
          <p>{home.isLoggedIn ? `${home.userName}님, 환영합니다.` : 'ver 0.1.0'}</p>
        </header>

        <div className="mobile-home-board">
          <p>최애의 사인은 작품 내에서 사망한 애니메이션 캐릭터를 추모하는 공간입니다.</p>
          <p>아래의 버튼을 눌러 계속 진행할 수 있습니다.</p>
        </div>

        <nav>
          <Button label="추모관 검색" onClick={home.search} />
          <Button label="추모관 신청" onClick={home.apply} />
          <Button label="신청 목록" onClick={home.applications} />
          {home.isLoggedIn ? (
            <>
              <Button label="내 추모관 관리" onClick={home.manage} />
              <Button label="내 컴퓨터" onClick={() => home.openApp('app.my-computer')} />
            </>
          ) : (
            <>
              <Button label="회원가입" onClick={home.signUp} />
              <Button label="로그인" onClick={home.login} />
            </>
          )}
          <Button label="공지사항" onClick={() => home.openApp('app.notification')} />
          <Button label="설정" onClick={() => home.openApp('app.settings')} />
          {home.isLoggedIn && <Button label="로그아웃" onClick={home.logout} />}
        </nav>

        <section>
          <h2>오늘의 추모관</h2>
          <div className="mobile-home-panel">
            {home.home.data?.today
              ? <TodayMemorial link={home.home.data.today} onOpen={home.openToday} />
              : <p className="mobile-home-empty">{home.home.loading ? '불러오는 중...' : home.home.error || '오늘의 첫 추모글을 남겨주세요.'}</p>}
          </div>
        </section>

        {home.home.data && home.home.data.ranking.length > 0 && (
          <section>
            <h2>절을 많이 받은 추모관</h2>
            <ol className="mobile-home-panel">
              {home.home.data.ranking.map((link, i) => (
                <li key={link.memorialId}>
                  <button className="list-row" onClick={() => home.openToday(link)}>
                    <strong>#{i + 1}</strong>
                    <span>{link.character.name}</span>
                    <small>{link.character.bowCount}회</small>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}

function TodayMemorial({ link, onOpen }: { link: MemorialLink; onOpen: (link: MemorialLink) => void }) {
  const { character } = link;
  return (
    <button className="list-row" onClick={() => onOpen(link)}>
      <img src={character.imageUrl} alt="" />
      <span>
        {character.name}
        <small>“{character.saying}”</small>
      </span>
    </button>
  );
}
