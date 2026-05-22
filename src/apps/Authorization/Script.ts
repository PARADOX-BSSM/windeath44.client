import { useState, useCallback, useEffect, useMemo } from 'react';
import api from '../../services/api/client';
import { setCookie, deleteCookie } from '../../services/api/cookie';
import { apiUrls } from '../../services/api/config';
import { useKernel } from '@windeath44/core/react';
import { useViewManager } from '@windeath44/core/router';
import type { HandlerRegistry } from '@windeath44/core/pdui';
import type { AuthView } from './Views';
import type { UserData } from '../../services/api/user';

export function useAuthScript(onAuthSuccess?: () => void, initialUser?: UserData | null) {
  const kernel = useKernel();
  const vm = useViewManager<AuthView>();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [sent, setSent] = useState(false);
  const [pwStep, setPwStep] = useState<'email' | 'code' | 'reset'>('email');
  const [pwDone, setPwDone] = useState(false);
  const [userData] = useState<UserData | null>(initialUser ?? null);

  const alert = useCallback((text: string) => {
    kernel.bus.publish('alert:show', 0, { text, icon: '/assets/apps/black_stone.svg' });
  }, [kernel]);

  useEffect(() => {
    if (!codeSent || timeLeft <= 0 || verified) return;
    const t = setInterval(() => setTimeLeft(p => p <= 1 ? (clearInterval(t), 0) : p - 1), 1000);
    return () => clearInterval(t);
  }, [codeSent, verified, timeLeft]);

  const setField = useCallback((key: string, val: string) => {
    setFields(prev => ({ ...prev, [key]: val }));
  }, []);

  const goBack = useCallback(() => { vm.navigate('login'); setError(''); setFields({}); }, [vm]);

  const sendCode = useCallback(async () => {
    const email = fields.email ?? '';
    if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
    if (verified) return;
    try { await api.post(`${apiUrls.auth}/email`, { email }); setCodeSent(true); setTimeLeft(180); setError(''); }
    catch { alert('이메일 전송에 실패했습니다.'); }
  }, [fields.email, verified, alert]);

  const verifyCode = useCallback(async () => {
    const check = fields.check ?? '';
    if (check.length !== 5) { setError('인증코드 5자리'); return; }
    try { await api.patch(`${apiUrls.auth}/email/valid`, { authorizationCode: check, email: fields.email }); setVerified(true); setError(''); }
    catch { alert('인증에 실패했습니다.'); }
  }, [fields.check, fields.email, alert]);

  const handlers = useMemo<HandlerRegistry>(() => ({
    selectProfile: () => {
      onAuthSuccess?.();
    },
    goLogin: () => { vm.navigate('login'); setError(''); setFields({}); },
    login: async () => {
      const userId = fields.userId ?? '';
      const password = fields.password ?? '';
      if (!userId) { setError('아이디를 입력해주세요'); return; }
      if (!password) { setError('비밀번호를 입력해주세요'); return; }
      setLoading(true); setError('');
      try {
        const res = await api.post(`${apiUrls.auth}/login`, { userId, password });
        const token = res.headers['authorization'];
        if (token) setCookie('access_token', token, 1);
        onAuthSuccess?.();
      } catch { alert('아이디와 비밀번호를 확인해주세요.'); }
      finally { setLoading(false); }
    },
    guest: () => { onAuthSuccess?.(); },
    goSignup: () => { vm.navigate('signup'); setError(''); setFields({}); setVerified(false); setCodeSent(false); },
    goFindId: () => { vm.navigate('findId'); setError(''); setFields({}); setSent(false); },
    goFindPassword: () => { vm.navigate('findPassword'); setError(''); setFields({}); setPwStep('email'); setPwDone(false); },
    goBack,
    signUp: async () => {
      const name = fields.name ?? '';
      const userId = fields.userId ?? '';
      const pw = fields.pw ?? '';
      const checkingPw = fields.checkingPw ?? '';
      if (!name) { setError('이름을 입력해주세요'); return; }
      if (userId.length < 6 || userId.length > 16) { setError('아이디는 6~16자'); return; }
      if (!verified) { setError('이메일 인증을 완료해주세요'); return; }
      if (pw.length < 8 || pw.length > 20) { setError('비밀번호는 8~20자'); return; }
      if (pw !== checkingPw) { setError('비밀번호 불일치'); return; }
      setLoading(true); setError('');
      try {
        await api.post(`${apiUrls.user}/register`, { userId, email: fields.email, name, password: pw });
        alert('회원가입이 완료되었습니다.');
        goBack();
      } catch (e: any) {
        const msg = e?.response?.status === 400 ? '이미 존재하는 이메일입니다.' : '회원가입에 실패했습니다.';
        alert(msg);
      }
      finally { setLoading(false); }
    },
    findId: async () => {
      const email = fields.email ?? '';
      if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
      setLoading(true); setError('');
      try { await api.post(`${apiUrls.auth}/user-id`, { email }); setSent(true); }
      catch { alert('아이디 찾기에 실패했습니다.'); }
      finally { setLoading(false); }
    },
  }), [fields, verified, goBack, vm, onAuthSuccess]);

  const pwActions = useMemo(() => ({
    _sendResetEmail: async () => {
      const email = fields.email ?? '';
      if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
      setLoading(true); setError('');
      try { await api.post(`${apiUrls.auth}/password`, { userId: email.split('@')[0], email }); setPwStep('code'); }
      catch { alert('이메일 전송에 실패했습니다.'); }
      finally { setLoading(false); }
    },
    _verifyPwCode: async () => {
      const code = fields.code ?? '';
      if (code.length !== 5) { setError('인증코드 5자리'); return; }
      setLoading(true); setError('');
      try { await api.patch(`${apiUrls.auth}/password/valid`, { authorizationCode: code }); setPwStep('reset'); }
      catch { alert('인증에 실패했습니다.'); }
      finally { setLoading(false); }
    },
    _resetPassword: async () => {
      const pw = fields.pw ?? '';
      const checkingPw = fields.checkingPw ?? '';
      if (pw.length < 8) { setError('비밀번호는 8자 이상'); return; }
      if (pw !== checkingPw) { setError('비밀번호 불일치'); return; }
      setLoading(true); setError('');
      try { await api.patch(`${apiUrls.user}/retrieve/password`, { email: fields.email, password: pw }); setPwDone(true); }
      catch { alert('비밀번호 재설정에 실패했습니다.'); }
      finally { setLoading(false); }
    },
    _goBack: goBack,
  }), [fields, goBack, alert]);

  const data = useMemo(() => ({
    ...fields,
    _setField: setField,
    _error: error,
    _loading: loading,
    _verified: verified,
    _codeSent: codeSent,
    _timeLeft: timeLeft,
    _sent: sent,
    _pwStep: pwStep,
    _pwDone: pwDone,
    _sendCode: sendCode,
    _verifyCode: verifyCode,
    _userName: userData?.name ?? '',
    _userProfile: userData?.profile ?? '',
    selectProfile: handlers.selectProfile,
    goLogin: handlers.goLogin,
    ...pwActions,
  }), [fields, error, loading, verified, codeSent, timeLeft, sent, pwStep, pwDone, setField, sendCode, verifyCode, pwActions, userData, handlers]);

  return { handlers, data };
}

// --- Auth state utilities (used by AuthorizationService in index.tsx) ---

const STORAGE_KEY = 'isLoggedIn';

type KernelBus = { bus: { publish: (topic: string, pid: number, data: unknown) => void } };

export function setLoggedInInternal(v: boolean, kernel: KernelBus, user?: UserData | null) {
  localStorage.setItem(STORAGE_KEY, v ? 'true' : 'false');
  kernel.bus.publish('auth:state', 0, { isLoggedIn: v, user });
}

export function clearAuthState(kernel: KernelBus) {
  deleteCookie('access_token');
  localStorage.removeItem(STORAGE_KEY);
  kernel.bus.publish('auth:state', 0, { isLoggedIn: false, user: null });
}
