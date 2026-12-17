import { useEffect, useState } from 'react';
import { useKernel } from '@windeath44/core/react';
import type { UserData } from '../api/user';

/**
 * Authorization 서비스가 `auth:state`로 알리는 로그인 상태.
 * locked는 로그인 화면을 지나기 전(부팅 직후·로그아웃 직후)이며, 바탕화면을 숨긴다.
 */
export interface SessionState {
  isLoggedIn: boolean;
  user: UserData | null;
  locked: boolean;
}

export interface Session extends SessionState {
  isAdmin: boolean;
}

const INITIAL: SessionState = { isLoggedIn: false, user: null, locked: true };

export function useSession(): Session {
  const kernel = useKernel();
  const [state, setState] = useState<SessionState>(INITIAL);

  useEffect(() => {
    const token = kernel.bus.subscribe('auth:state', (event) => setState(event.payload as SessionState));
    kernel.bus.publish('auth:request-state', 0, {});
    return () => { kernel.bus.unsubscribe(token); };
  }, [kernel]);

  return { ...state, isAdmin: state.user?.role === 'ADMIN' };
}
