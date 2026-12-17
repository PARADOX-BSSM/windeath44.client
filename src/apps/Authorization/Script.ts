import { useCallback, useEffect, useMemo, useState } from 'react';
import { useViewManager } from '@windeath44/core/router';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import * as auth from '../../services/api/auth';
import { getCookie } from '../../services/api/cookie';
import { describeApiError, getApiStatus } from '../../services/api/errors';
import { fetchUser, type UserData } from '../../services/api/user';
import type { AuthView } from './Views';

export type PasswordStep = 'email' | 'code' | 'reset' | 'done';

export interface AuthModel {
  fields: Record<string, string>;
  error: string;
  notice: string;
  busy: boolean;
  verified: boolean;
  codeSent: boolean;
  timeLeft: number;
  passwordStep: PasswordStep;
  savedUser: UserData | null;
  setField: (key: string, value: string) => void;
  /** 입력 칸에서 Enter를 눌렀을 때 실행할 동작 */
  submit: () => void;
  sendCode: () => void;
  verifyCode: () => void;
  enterAsSavedUser: () => void;
  goLogin: () => void;
}

const CODE_SECONDS = 180;
const CODE_LENGTH = 5;

const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function passwordProblem(password: string, confirmation: string): string {
  if (password.length < 8 || password.length > 20) return '비밀번호는 8~20자로 입력해주세요.';
  if (password !== confirmation) return '비밀번호가 서로 다릅니다.';
  return '';
}

export function useAuthScript(savedUser: UserData | null, onEnter: (user: UserData | null) => void) {
  const vm = useViewManager<AuthView>();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [passwordStep, setPasswordStep] = useState<PasswordStep>('email');

  const counting = codeSent && !verified && timeLeft > 0;
  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => setTimeLeft((left) => Math.max(0, left - 1)), 1000);
    return () => clearInterval(timer);
  }, [counting]);

  const setField = useCallback((key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setError('');
  }, []);

  const go = useCallback((view: AuthView, message = '') => {
    vm.navigate(view);
    setFields({});
    setError('');
    setNotice(message);
    setVerified(false);
    setCodeSent(false);
    setPasswordStep('email');
  }, [vm]);

  /** 같은 요청을 두 번 보내지 않도록 막고, 실패하면 사유를 폼 안에 보여준다. */
  const run = useCallback(async (action: () => Promise<void>, describe: (e: unknown) => string) => {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  }, [busy]);

  const value = useCallback((key: string) => fields[key] ?? '', [fields]);
  const email = value('email').trim();
  const userId = value('userId').trim();

  const login = useCallback(() => {
    const password = value('password');
    if (!userId) { setError('아이디를 입력해주세요.'); return; }
    if (!password) { setError('비밀번호를 입력해주세요.'); return; }
    void run(async () => {
      await auth.login({ userId, password });
      onEnter(await fetchUser());
    }, (e) => {
      // 아이디가 있는지 알 수 없도록 두 경우를 같은 문장으로 안내한다.
      const status = getApiStatus(e);
      return status === 400 || status === 404 ? '아이디와 비밀번호를 확인해주세요.' : describeApiError(e, '로그인에 실패했습니다.');
    });
  }, [userId, value, run, onEnter]);

  const sendCode = useCallback(() => {
    if (!isEmail(email)) { setError('이메일을 확인해주세요.'); return; }
    void run(async () => {
      await auth.sendEmailCode(email);
      setCodeSent(true);
      setTimeLeft(CODE_SECONDS);
    }, (e) => describeApiError(e, '인증코드를 보내지 못했습니다.'));
  }, [email, run]);

  const verifyCode = useCallback(() => {
    const code = value('check').trim();
    if (code.length !== CODE_LENGTH) { setError(`인증코드 ${CODE_LENGTH}자리를 입력해주세요.`); return; }
    void run(async () => {
      await auth.verifyEmailCode(email, code);
      setVerified(true);
    }, (e) => describeApiError(e, '인증에 실패했습니다.'));
  }, [email, value, run]);

  const signUp = useCallback(() => {
    const name = value('name').trim();
    const password = value('pw');
    if (!name) { setError('사용자 이름을 입력해주세요.'); return; }
    if (!/^[A-Za-z0-9_-]{6,16}$/.test(userId)) { setError('아이디는 영문·숫자·_·- 6~16자로 입력해주세요.'); return; }
    if (!verified) { setError('이메일 인증을 완료해주세요.'); return; }
    const problem = passwordProblem(password, value('checkingPw'));
    if (problem) { setError(problem); return; }
    void run(async () => {
      await auth.register({ userId, email, name, password });
      go('login', '회원가입이 완료되었습니다. 로그인해주세요.');
      setFields({ userId });
    }, (e) => describeApiError(e, '회원가입에 실패했습니다.'));
  }, [userId, email, verified, value, run, go]);

  const findId = useCallback(() => {
    if (!isEmail(email)) { setError('이메일을 확인해주세요.'); return; }
    void run(async () => {
      await auth.sendUserId(email);
      setNotice('입력하신 이메일로 아이디를 보냈습니다.');
    }, (e) => describeApiError(e, '아이디를 찾지 못했습니다.'));
  }, [email, run]);

  const submitPassword = useCallback(() => {
    if (passwordStep === 'email') {
      if (!userId) { setError('아이디를 입력해주세요.'); return; }
      if (!isEmail(email)) { setError('이메일을 확인해주세요.'); return; }
      void run(async () => {
        await auth.sendPasswordCode(userId, email);
        setPasswordStep('code');
      }, (e) => describeApiError(e, '인증코드를 보내지 못했습니다.'));
    } else if (passwordStep === 'code') {
      const code = value('code').trim();
      if (code.length !== CODE_LENGTH) { setError(`인증코드 ${CODE_LENGTH}자리를 입력해주세요.`); return; }
      void run(async () => {
        await auth.verifyPasswordCode(code);
        setPasswordStep('reset');
      }, (e) => describeApiError(e, '인증에 실패했습니다.'));
    } else if (passwordStep === 'reset') {
      const password = value('pw');
      const problem = passwordProblem(password, value('checkingPw'));
      if (problem) { setError(problem); return; }
      void run(async () => {
        await auth.resetPassword(email, password);
        setPasswordStep('done');
      }, (e) => describeApiError(e, '비밀번호를 재설정하지 못했습니다.'));
    }
  }, [passwordStep, userId, email, value, run]);

  const enterAsSavedUser = useCallback(() => { onEnter(savedUser); }, [onEnter, savedUser]);

  const enterAsGuest = useCallback(() => {
    // 저장된 로그인을 남겨두면 손님으로 들어가도 이전 계정으로 요청이 나간다.
    const ready = getCookie('access_token') ? auth.logout().catch(() => undefined) : Promise.resolve();
    void ready.then(() => onEnter(null));
  }, [onEnter]);

  const goLogin = useCallback(() => go('login'), [go]);

  const handlers = useMemo<HandlerRegistry>(() => ({
    login,
    signUp,
    findId,
    submitPassword,
    guest: enterAsGuest,
    goLogin,
    goSignup: () => go('signup'),
    goFindId: () => go('findId'),
    goFindPassword: () => go('findPassword'),
  }), [login, signUp, findId, submitPassword, enterAsGuest, goLogin, go]);

  const submits: Record<AuthView, () => void> = {
    profileSelect: enterAsSavedUser, login, signup: signUp, findId, findPassword: submitPassword,
  };

  const model: AuthModel = {
    fields, error, notice, busy, verified, codeSent, timeLeft, passwordStep, savedUser,
    setField, submit: submits[vm.currentView], sendCode, verifyCode, enterAsSavedUser, goLogin,
  };

  return { handlers, data: { auth: model } };
}
