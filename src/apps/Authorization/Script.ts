import { useState, useCallback, useEffect, useMemo } from 'react';
import api from '../../services/api/client';
import { setCookie } from '../../services/api/cookie';
import { apiUrls } from '../../services/api/config';
import { setLoggedIn } from './index';
import { showModal } from '../Alert';
import type { HandlerRegistry } from '@windeath44/core/pdui';

type View = 'login' | 'signup' | 'findId' | 'findPassword';

export function useAuthScript(view: string, setView: (v: View) => void, onAuthSuccess?: () => void) {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [sent, setSent] = useState(false);
  const [pwStep, setPwStep] = useState<'email' | 'code' | 'reset'>('email');
  const [pwDone, setPwDone] = useState(false);

  useEffect(() => {
    if (!codeSent || timeLeft <= 0 || verified) return;
    const t = setInterval(() => setTimeLeft(p => p <= 1 ? (clearInterval(t), 0) : p - 1), 1000);
    return () => clearInterval(t);
  }, [codeSent, verified, timeLeft]);

  const setField = useCallback((key: string, val: string) => {
    setFields(prev => ({ ...prev, [key]: val }));
  }, []);

  const goBack = useCallback(() => { setView('login'); setError(''); setFields({}); }, [setView]);

  const sendCode = useCallback(async () => {
    const email = fields.email ?? '';
    if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
    if (verified) return;
    try { await api.post('/email', { email }); setCodeSent(true); setTimeLeft(180); setError(''); }
    catch { showModal({ text: '이메일 전송에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
  }, [fields.email, verified]);

  const verifyCode = useCallback(async () => {
    const check = fields.check ?? '';
    if (check.length !== 5) { setError('인증코드 5자리'); return; }
    try { await api.patch('/email/valid', { authorizationCode: check, email: fields.email }); setVerified(true); setError(''); }
    catch { showModal({ text: '인증에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
  }, [fields.check, fields.email]);

  const handlers = useMemo<HandlerRegistry>(() => ({
    login: async () => {
      const userId = fields.userId ?? '';
      const password = fields.password ?? '';
      if (!userId) { setError('아이디를 입력해주세요'); return; }
      if (!password) { setError('비밀번호를 입력해주세요'); return; }
      setLoading(true); setError('');
      try {
        const res = await api.post('/login', { userId, password });
        const token = res.headers['authorization'];
        if (token) setCookie('access_token', token, 1);
        setLoggedIn(true);
        onAuthSuccess?.();
      } catch { showModal({ text: '아이디와 비밀번호를 확인해주세요.', icon: '/assets/apps/black_stone.svg' }); }
      finally { setLoading(false); }
    },
    guest: () => { onAuthSuccess?.(); },
    goSignup: () => { setView('signup'); setError(''); setFields({}); setVerified(false); setCodeSent(false); },
    goFindId: () => { setView('findId'); setError(''); setFields({}); setSent(false); },
    goFindPassword: () => { setView('findPassword'); setError(''); setFields({}); setPwStep('email'); setPwDone(false); },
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
        showModal({ text: '회원가입이 완료되었습니다.', icon: '/assets/apps/black_stone.svg', onConfirm: () => goBack() });
      } catch (e: any) {
        const msg = e?.response?.status === 400 ? '이미 존재하는 이메일입니다.' : '회원가입에 실패했습니다.';
        showModal({ text: msg, icon: '/assets/apps/black_stone.svg' });
      }
      finally { setLoading(false); }
    },
    findId: async () => {
      const email = fields.email ?? '';
      if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
      setLoading(true); setError('');
      try { await api.post('/user-id', { email }); setSent(true); }
      catch { showModal({ text: '아이디 찾기에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
      finally { setLoading(false); }
    },
  }), [fields, verified, goBack, setView, onAuthSuccess]);

  const pwActions = useMemo(() => ({
    _sendResetEmail: async () => {
      const email = fields.email ?? '';
      if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
      setLoading(true); setError('');
      try { await api.post('/password', { userId: email.split('@')[0], email }); setPwStep('code'); }
      catch { showModal({ text: '이메일 전송에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
      finally { setLoading(false); }
    },
    _verifyPwCode: async () => {
      const code = fields.code ?? '';
      if (code.length !== 5) { setError('인증코드 5자리'); return; }
      setLoading(true); setError('');
      try { await api.patch('/password/valid', { authorizationCode: code }); setPwStep('reset'); }
      catch { showModal({ text: '인증에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
      finally { setLoading(false); }
    },
    _resetPassword: async () => {
      const pw = fields.pw ?? '';
      const checkingPw = fields.checkingPw ?? '';
      if (pw.length < 8) { setError('비밀번호는 8자 이상'); return; }
      if (pw !== checkingPw) { setError('비밀번호 불일치'); return; }
      setLoading(true); setError('');
      try { await api.patch(`${apiUrls.user}/retrieve/password`, { email: fields.email, password: pw }); setPwDone(true); }
      catch { showModal({ text: '비밀번호 재설정에 실패했습니다.', icon: '/assets/apps/black_stone.svg' }); }
      finally { setLoading(false); }
    },
    _goBack: goBack,
  }), [fields, goBack]);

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
    ...pwActions,
  }), [fields, error, loading, verified, codeSent, timeLeft, sent, pwStep, pwDone, setField, sendCode, verifyCode, pwActions]);

  return { handlers, data };
}
