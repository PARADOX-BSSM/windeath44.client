import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import type React from 'react';

const registerWidgets = () => {
  defaultRegistry.register('AuthLogo', Logo as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthPinkBar', PinkBar as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthFormArea', FormArea as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthButtonBar', ButtonBar as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthInputField', InputField as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthErrorMsg', ErrorMsg as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthSectionTitle', SectionTitle as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthEmailRow', EmailRow as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthCodeRow', CodeRow as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthFindIdResult', FindIdResult as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthPasswordStep', PasswordStep as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthPasswordButtonBar', PasswordButtonBar as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthProfileArea', ProfileArea as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthProfileCard', ProfileCard as React.ComponentType<Record<string, unknown>>);
  defaultRegistry.register('AuthProfileActions', ProfileActions as React.ComponentType<Record<string, unknown>>);
};
registerWidgets();

const t = tokens;

const inputStyle: React.CSSProperties = {
  width: '80%', padding: '4px 8px', border: `2px solid ${t.color.titleBar}`,
  fontFamily: t.font.family, fontSize: 16, outline: 'none', background: '#fff', height: 32,
};

function Logo() {
  return (
    <div style={{ width: '100%', height: 180, background: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <img src="/assets/system/logo.svg" alt="logo" style={{ width: '100%', height: 180 }} />
    </div>
  );
}

function PinkBar() {
  return <div style={{ width: '100%', height: 10, background: '#ffbbf5' }} />;
}

function FormArea({ children }: { children?: React.ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 20px' }}>{children}</div>;
}

function ButtonBar({ children }: { children?: React.ReactNode }) {
  return <div style={{ position: 'absolute', bottom: 0, right: 0, display: 'flex', gap: 10, padding: '12px 16px' }}>{children}</div>;
}

function InputField({ fieldKey, label, fieldType = 'text', placeholder }: {
  fieldKey: string; label: string; fieldType?: string; placeholder?: string;
}) {
  const data = usePduiData();
  const val = String(data[fieldKey] ?? '');
  const setter = data._setField as ((key: string, val: string) => void) | undefined;
  return (
    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: t.font.family, fontSize: 20 }}>
      {label}:
      <input type={fieldType} value={val} onChange={(e) => setter?.(fieldKey, e.target.value)} placeholder={placeholder} style={inputStyle} />
    </label>
  );
}

function ErrorMsg() {
  const data = usePduiData();
  const msg = String(data._error ?? '');
  if (!msg) return null;
  return <div style={{ color: '#e74c3c', fontFamily: t.font.family, fontSize: 12 }}>{msg}</div>;
}

function SectionTitle({ text }: { text: string }) {
  return <div style={{ fontFamily: t.font.family, fontSize: 16, marginBottom: 6 }}>{text}</div>;
}

function EmailRow() {
  const data = usePduiData();
  const email = String(data.email ?? '');
  const verified = data._verified === true;
  const codeSent = data._codeSent === true;
  const setter = data._setField as ((key: string, val: string) => void) | undefined;
  const sendCode = data._sendCode as (() => void) | undefined;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: t.font.family, fontSize: 20 }}>이메일:</span>
      <div style={{ display: 'flex', gap: 6, width: '80%', alignItems: 'center' }}>
        <input value={email} onChange={(e) => setter?.('email', e.target.value)} disabled={verified} placeholder="example@email.com" style={{ ...inputStyle, flex: 1 }} />
        <button onClick={sendCode} disabled={verified} style={{ padding: '4px 10px', fontFamily: t.font.family, fontSize: 13, background: t.color.lightPrimary, border: 'none', cursor: 'pointer', boxShadow: 'inset -1px -1px 0 0 #dcafdd, inset 1px 1px 0 0 white', height: 32 }}>{verified ? '인증완료' : codeSent ? '재전송' : '코드전송'}</button>
      </div>
    </div>
  );
}

function CodeRow() {
  const data = usePduiData();
  const check = String(data.check ?? '');
  const verified = data._verified === true;
  const timeLeft = Number(data._timeLeft ?? 0);
  const setter = data._setField as ((key: string, val: string) => void) | undefined;
  const verifyCode = data._verifyCode as (() => void) | undefined;
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: t.font.family, fontSize: 20 }}>인증코드:</span>
      <div style={{ display: 'flex', gap: 6, width: '80%', alignItems: 'center' }}>
        <input value={check} onChange={(e) => setter?.('check', e.target.value)} disabled={verified} maxLength={5} style={{ ...inputStyle, flex: 1 }} />
        <span style={{ fontSize: 10 }}>{fmt(timeLeft)}</span>
        <button onClick={verifyCode} disabled={verified} style={{ padding: '4px 10px', fontFamily: t.font.family, fontSize: 13, background: t.color.lightPrimary, border: 'none', cursor: 'pointer', boxShadow: 'inset -1px -1px 0 0 #dcafdd, inset 1px 1px 0 0 white', height: 32 }}>확인</button>
      </div>
    </div>
  );
}

function FindIdResult() {
  const data = usePduiData();
  if (data._sent !== true) return null;
  return <div style={{ fontFamily: t.font.family, fontSize: 13 }}>입력하신 이메일로 아이디를 발송했습니다</div>;
}

function PasswordStep() {
  const data = usePduiData();
  const step = String(data._pwStep ?? 'email');
  const done = data._pwDone === true;
  const setter = data._setField as ((key: string, val: string) => void) | undefined;

  if (done) return <div style={{ fontFamily: t.font.family, fontSize: 16 }}>비밀번호가 재설정되었습니다</div>;
  if (step === 'email') return (<><SectionTitle text="비밀번호 찾기" /><InputField fieldKey="email" label="이메일" placeholder="example@email.com" /></>);
  if (step === 'code') return (<><SectionTitle text="인증코드 입력" /><InputField fieldKey="code" label="인증코드" /></>);
  return (
    <>
      <SectionTitle text="새 비밀번호 설정" />
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: t.font.family, fontSize: 20 }}>
        비밀번호:
        <input type="password" value={String(data.pw ?? '')} onChange={(e) => setter?.('pw', e.target.value)} placeholder="8자 이상" style={inputStyle} />
      </label>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: t.font.family, fontSize: 20 }}>
        비밀번호 확인:
        <input type="password" value={String(data.checkingPw ?? '')} onChange={(e) => setter?.('checkingPw', e.target.value)} style={inputStyle} />
      </label>
    </>
  );
}

function PasswordButtonBar() {
  const data = usePduiData();
  const step = String(data._pwStep ?? 'email');
  const done = data._pwDone === true;
  const loading = data._loading === true;

  return (
    <div style={{ position: 'absolute', bottom: 0, right: 0, display: 'flex', gap: 10, padding: '12px 16px' }}>
      {step === 'email' && !done && <Button label="다음" onClick={data._sendResetEmail as () => void} disabled={loading} />}
      {step === 'code' && !done && <Button label="확인" onClick={data._verifyPwCode as () => void} disabled={loading} />}
      {step === 'reset' && !done && <Button label="재설정" onClick={data._resetPassword as () => void} disabled={loading} />}
      <Button label="뒤로" onClick={data._goBack as () => void} />
    </div>
  );
}

function ProfileArea({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 20,
      padding: '24px 20px',
    }}>
      {children}
    </div>
  );
}

function ProfileCard() {
  const data = usePduiData();
  const name = String(data._userName ?? '');
  const profile = String(data._userProfile ?? '');
  const selectProfile = data.selectProfile as (() => void) | undefined;

  return (
    <div
      onClick={selectProfile}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        padding: '20px 32px', cursor: 'pointer',
        background: t.color.lightPrimary,
        boxShadow: t.shadow.buttonUp,
        transition: 'box-shadow 0.1s',
      }}
      onMouseDown={(e) => {
        e.currentTarget.style.boxShadow = t.shadow.buttonDown;
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.boxShadow = t.shadow.buttonUp;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = t.shadow.buttonUp;
      }}
    >
      <div style={{
        width: 96, height: 96,
        border: `3px solid ${t.color.titleBar}`, overflow: 'hidden',
        background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {profile ? (
          <img src={profile} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <img src="/assets/apps/user.svg" alt="user" style={{ width: 56, height: 56, opacity: 0.5 }} />
        )}
      </div>
      <span style={{ fontFamily: t.font.family, fontSize: 18, fontWeight: 600, color: '#333' }}>
        {name || '사용자'}
      </span>
    </div>
  );
}

function ProfileActions() {
  const data = usePduiData();
  const goLogin = data.goLogin as (() => void) | undefined;

  return (
    <div style={{ position: 'absolute', bottom: 0, right: 0, display: 'flex', gap: 10, padding: '12px 16px' }}>
      <Button label="다른 계정으로 로그인" onClick={goLogin} />
    </div>
  );
}
