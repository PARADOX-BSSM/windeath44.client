import { useState, useCallback, useEffect } from 'react';
import api from '../../services/api/client';
import { setCookie, deleteCookie, getCookie } from '../../services/api/cookie';
import { apiUrls } from '../../services/api/config';
import { useMarkReady } from '@windeath44/core/react';

type View = 'login' | 'signup' | 'findId' | 'findPassword';

const STORAGE_KEY = 'isLoggedIn';

export function isLoggedIn(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

export function setLoggedIn(v: boolean) {
  localStorage.setItem(STORAGE_KEY, v ? 'true' : 'false');
}

export function logout() {
  deleteCookie('access_token');
  localStorage.removeItem(STORAGE_KEY);
}

export const appManifest = {
  id: 'app.authorization',
  name: 'Authorization',
  displayName: '인증',
  version: '0.1.0',
  kind: 'app' as const,
  singleton: true,
  icon: '/assets/apps/user.svg',
  autoStart: false,
  showOnDesktop: false,
  showInMenu: false,
  windowSize: { width: 800, height: 508 },
  windowPosition: { x: 240, y: 120 },
  get component() { return Authorization; },
};

export function Authorization({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const [view, setView] = useState<View>('login');
  const goTo = useCallback((next: View) => setView(next), []);

  useEffect(() => {
    if (pid) markReady(pid);
  }, [pid, markReady]);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ width: '100%', height: 180, background: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <img src="/assets/system/logo.svg" alt="logo" style={{ width: '100%', height: 180 }} />
      </div>
      <div style={{ width: '100%', height: 10, background: '#ffbbf5' }} />
      <div style={{ background: '#ffd3fb', width: '100%', flex: 1, position: 'relative' }}>
        {view === 'login' && <LoginContent onSignUp={() => goTo('signup')} onFindId={() => goTo('findId')} onFindPassword={() => goTo('findPassword')} />}
        {view === 'signup' && <SignUpContent onBack={() => goTo('login')} />}
        {view === 'findId' && <FindIdContent onBack={() => goTo('login')} />}
        {view === 'findPassword' && <FindPasswordContent onBack={() => goTo('login')} />}
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder, disabled }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; disabled?: boolean;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Galmuri11', sans-serif", fontSize: 20 }}>
      {label}:
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} style={{ flex: 1, padding: '6px 8px', border: '2px solid #e774dd', fontFamily: "'Galmuri11', sans-serif", fontSize: 20, outline: 'none', background: '#fff' }} />
    </label>
  );
}

function ActionBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: '6px 16px', fontFamily: "'Galmuri11', sans-serif", fontSize: 20, color: '#2e2e2e',
      background: '#ffd3fb', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
      boxShadow: 'inset -1px -1px 0 0 #2e2e2e, inset 1px 1px 0 0 #2e2e2e, inset -2px -2px 0 0 #2e2e2e, inset 2px 2px 0 0 white, inset -3px -3px 0 0 #dcafdd, inset 3px 3px 0 0 #ffbbf5',
    }}>{label}</button>
  );
}

function ButtonBar({ children }: { children: React.ReactNode }) {
  return <div style={{ position: 'absolute', bottom: 0, right: 0, display: 'flex', gap: 10, padding: 16 }}>{children}</div>;
}

function ErrorMsg({ msg }: { msg: string }) {
  if (!msg) return null;
  return <div style={{ color: '#e74c3c', fontFamily: "'Galmuri11', sans-serif", fontSize: 16 }}>{msg}</div>;
}

function FormArea({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 24 }}>{children}</div>;
}

function LoginContent({ onSignUp, onFindId, onFindPassword }: { onSignUp: () => void; onFindId: () => void; onFindPassword: () => void }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!userId) { setError('아이디를 입력해주세요'); return; }
    if (!password) { setError('비밀번호를 입력해주세요'); return; }
    setLoading(true); setError('');
    try {
      const res = await api.post('/login', { userId, password });
      const token = res.headers['authorization'];
      if (token) setCookie('access_token', token, 1);
      setLoggedIn(true);
      window.location.reload();
    } catch { setError('아이디와 비밀번호를 확인해주세요'); }
    finally { setLoading(false); }
  };

  const handleGuest = () => { setLoggedIn(true); window.location.reload(); };

  return (
    <>
      <FormArea>
        <InputField label="아이디" value={userId} onChange={setUserId} />
        <InputField label="비밀번호" value={password} onChange={setPassword} type="password" />
        <ErrorMsg msg={error} />
      </FormArea>
      <ButtonBar>
        <ActionBtn label="손님으로 입장" onClick={handleGuest} />
        <ActionBtn label="회원가입" onClick={onSignUp} />
        <ActionBtn label="아이디 찾기" onClick={onFindId} />
        <ActionBtn label="비밀번호 찾기" onClick={onFindPassword} />
        <ActionBtn label="로그인" onClick={handleLogin} disabled={loading} />
      </ButtonBar>
    </>
  );
}

function SignUpContent({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [check, setCheck] = useState('');
  const [pw, setPw] = useState('');
  const [checkingPw, setCheckingPw] = useState('');
  const [verified, setVerified] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!codeSent || timeLeft <= 0 || verified) return;
    const t = setInterval(() => setTimeLeft(p => p <= 1 ? (clearInterval(t), 0) : p - 1), 1000);
    return () => clearInterval(t);
  }, [codeSent, verified, timeLeft]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const sendCode = async () => {
    if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
    if (verified) return;
    try { await api.post('/email', { email }); setCodeSent(true); setTimeLeft(180); setError(''); }
    catch { setError('이메일 전송 실패'); }
  };

  const verifyCode = async () => {
    if (check.length !== 5) { setError('인증코드 5자리'); return; }
    try { await api.patch('/email/valid', { authorizationCode: check, email }); setVerified(true); setError(''); }
    catch { setError('인증 실패'); }
  };

  const handleSignUp = async () => {
    if (!name) { setError('이름을 입력해주세요'); return; }
    if (userId.length < 6 || userId.length > 16) { setError('아이디는 6~16자'); return; }
    if (!verified) { setError('이메일 인증을 완료해주세요'); return; }
    if (pw.length < 8 || pw.length > 20) { setError('비밀번호는 8~20자'); return; }
    if (pw !== checkingPw) { setError('비밀번호 불일치'); return; }
    setLoading(true); setError('');
    try {
      await api.post(`${apiUrls.user}/register`, { userId, email, name, password: pw });
      alert('회원가입 완료'); onBack();
    } catch (e: any) { setError(e?.response?.status === 400 ? '이미 존재하는 이메일' : '회원가입 실패'); }
    finally { setLoading(false); }
  };

  return (
    <>
      <FormArea>
        <InputField label="사용자 이름" value={name} onChange={setName} />
        <InputField label="아이디" value={userId} onChange={setUserId} placeholder="6~16자" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20 }}>이메일:</span>
          <div style={{ display: 'flex', gap: 8, flex: '0 0 80%', alignItems: 'center' }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} disabled={verified} placeholder="example@email.com" style={{ flex: 1, padding: '6px 8px', border: '2px solid #e774dd', fontFamily: "'Galmuri11', sans-serif", fontSize: 20, outline: 'none', background: '#fff' }} />
            <button onClick={sendCode} disabled={verified} style={{ padding: '4px 10px', fontFamily: "'Galmuri11', sans-serif", fontSize: 16, background: '#ffd3fb', border: 'none', cursor: 'pointer', boxShadow: 'inset -1px -1px 0 0 #dcafdd, inset 1px 1px 0 0 white' }}>{verified ? '인증완료' : codeSent ? '재전송' : '코드전송'}</button>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20 }}>인증코드:</span>
          <div style={{ display: 'flex', gap: 8, flex: '0 0 80%', alignItems: 'center' }}>
            <input value={check} onChange={(e) => setCheck(e.target.value)} disabled={verified} maxLength={5} style={{ flex: 1, padding: '6px 8px', border: '2px solid #e774dd', fontFamily: "'Galmuri11', sans-serif", fontSize: 20, outline: 'none', background: '#fff' }} />
            <span style={{ fontSize: 12 }}>{fmt(timeLeft)}</span>
            <button onClick={verifyCode} disabled={verified} style={{ padding: '4px 10px', fontFamily: "'Galmuri11', sans-serif", fontSize: 16, background: '#ffd3fb', border: 'none', cursor: 'pointer', boxShadow: 'inset -1px -1px 0 0 #dcafdd, inset 1px 1px 0 0 white' }}>확인</button>
          </div>
        </div>
        <InputField label="비밀번호" value={pw} onChange={setPw} type="password" placeholder="8~20자" />
        <InputField label="비밀번호 재입력" value={checkingPw} onChange={setCheckingPw} type="password" />
        <ErrorMsg msg={error} />
      </FormArea>
      <ButtonBar>
        <ActionBtn label="확인" onClick={handleSignUp} disabled={loading} />
        <ActionBtn label="취소" onClick={onBack} />
      </ButtonBar>
    </>
  );
}

function FindIdContent({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleFind = async () => {
    if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
    setLoading(true); setError('');
    try { await api.post('/user-id', { email }); setSent(true); }
    catch { setError('아이디 찾기 실패'); }
    finally { setLoading(false); }
  };

  return (
    <>
      <FormArea>
        <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20, marginBottom: 8 }}>아이디 찾기</div>
        <InputField label="이메일" value={email} onChange={setEmail} placeholder="example@email.com" />
        {sent && <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 16 }}>입력하신 이메일로 아이디를 발송했습니다</div>}
        <ErrorMsg msg={error} />
      </FormArea>
      <ButtonBar>
        <ActionBtn label="발송" onClick={handleFind} disabled={loading} />
        <ActionBtn label="뒤로" onClick={onBack} />
      </ButtonBar>
    </>
  );
}

function FindPasswordContent({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState<'email' | 'code' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [checkingPw, setCheckingPw] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const sendResetEmail = async () => {
    if (!email || !email.includes('@')) { setError('이메일을 확인해주세요'); return; }
    setLoading(true); setError('');
    try { await api.post('/password', { userId: email.split('@')[0], email }); setStep('code'); }
    catch { setError('이메일 전송 실패'); }
    finally { setLoading(false); }
  };

  const verifyCode = async () => {
    if (code.length !== 5) { setError('인증코드 5자리'); return; }
    setLoading(true); setError('');
    try { await api.patch('/password/valid', { authorizationCode: code }); setStep('reset'); }
    catch { setError('인증 실패'); }
    finally { setLoading(false); }
  };

  const resetPassword = async () => {
    if (pw.length < 8) { setError('비밀번호는 8자 이상'); return; }
    if (pw !== checkingPw) { setError('비밀번호 불일치'); return; }
    setLoading(true); setError('');
    try { await api.patch(`${apiUrls.user}/retrieve/password`, { email, password: pw }); setDone(true); }
    catch { setError('비밀번호 재설정 실패'); }
    finally { setLoading(false); }
  };

  return (
    <>
      <FormArea>
        {step === 'email' && (
          <>
            <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20, marginBottom: 8 }}>비밀번호 찾기</div>
            <InputField label="이메일" value={email} onChange={setEmail} placeholder="example@email.com" />
          </>
        )}
        {step === 'code' && (
          <>
            <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20, marginBottom: 8 }}>인증코드 입력</div>
            <InputField label="인증코드" value={code} onChange={setCode} />
          </>
        )}
        {step === 'reset' && !done && (
          <>
            <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20, marginBottom: 8 }}>새 비밀번호 설정</div>
            <InputField label="비밀번호" value={pw} onChange={setPw} type="password" placeholder="8자 이상" />
            <InputField label="비밀번호 확인" value={checkingPw} onChange={setCheckingPw} type="password" />
          </>
        )}
        {done && <div style={{ fontFamily: "'Galmuri11', sans-serif", fontSize: 20 }}>비밀번호가 재설정되었습니다</div>}
        <ErrorMsg msg={error} />
      </FormArea>
      <ButtonBar>
        {step === 'email' && !done && <ActionBtn label="다음" onClick={sendResetEmail} disabled={loading} />}
        {step === 'code' && !done && <ActionBtn label="확인" onClick={verifyCode} disabled={loading} />}
        {step === 'reset' && !done && <ActionBtn label="재설정" onClick={resetPassword} disabled={loading} />}
        <ActionBtn label="뒤로" onClick={onBack} />
      </ButtonBar>
    </>
  );
}
