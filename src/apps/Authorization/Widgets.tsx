import type React from 'react';
import { defaultRegistry, usePduiData } from '@windeath44/core/pdui';
import { DEFAULT_PROFILE } from '../../data/profile';
import { tokens } from '../../widgets/tokens';
import { Button } from '../../widgets/Button';
import type { AuthModel } from './Script';

const t = tokens;

const useAuth = () => usePduiData().auth as AuthModel;

const inputStyle: React.CSSProperties = {
  height: 32, padding: '4px 8px', border: `2px solid ${t.color.titleBar}`, background: '#fff',
  fontFamily: t.font.family, fontSize: 16, color: t.color.black,
};

const smallButton: React.CSSProperties = { height: 32, fontSize: 14, padding: '4px 12px', flexShrink: 0 };

const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function Logo({ height = 180 }: { height?: number }) {
  return (
    <div className="auth-logo" style={{ width: '100%', height, flexShrink: 0, background: '#fff' }}>
      <img src="/assets/system/logo.svg" alt="최애의 사인" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  );
}

function PinkBar() {
  return <div style={{ width: '100%', height: 10, flexShrink: 0, background: t.color.secondary }} />;
}

function FormArea({ children }: { children?: React.ReactNode }) {
  const { submit } = useAuth();
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 20px' }}
    >
      {children}
      {/* 입력 칸이 둘 이상이면 submit 버튼이 있어야 Enter가 동작한다 */}
      <button type="submit" hidden aria-hidden tabIndex={-1} />
    </form>
  );
}

function ButtonBar({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10, marginTop: 'auto', padding: '8px 16px 12px' }}>
      {children}
    </div>
  );
}

const AUTOCOMPLETE: Record<string, string> = {
  userId: 'username', password: 'current-password', pw: 'new-password', checkingPw: 'new-password',
  email: 'email', code: 'one-time-code',
};

function InputField({ fieldKey, label, fieldType = 'text', placeholder, maxLength }: {
  fieldKey: string; label: string; fieldType?: string; placeholder?: string; maxLength?: number;
}) {
  const { fields, setField } = useAuth();
  return (
    <label className="auth-row">
      {label}:
      <input
        name={fieldKey}
        type={fieldType}
        value={fields[fieldKey] ?? ''}
        onChange={(e) => setField(fieldKey, e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={AUTOCOMPLETE[fieldKey] ?? 'off'}
        style={inputStyle}
      />
    </label>
  );
}

function Message() {
  const { error, notice, busy } = useAuth();
  const text = busy ? '처리 중입니다...' : error || notice;
  return (
    <div role="status" style={{ minHeight: 18, fontFamily: t.font.family, fontSize: 14, color: error && !busy ? '#c0263f' : '#8a4d86' }}>
      {text}
    </div>
  );
}

function SectionTitle({ text }: { text: string }) {
  return <div style={{ fontFamily: t.font.family, fontSize: 18 }}>{text}</div>;
}

function EmailRow() {
  const { fields, setField, verified, codeSent, sendCode, busy } = useAuth();
  return (
    <div className="auth-row">
      <label htmlFor="auth-email">이메일:</label>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          id="auth-email" name="email" type="email" autoComplete="email" placeholder="example@email.com"
          value={fields.email ?? ''} disabled={verified}
          onChange={(e) => setField('email', e.target.value)}
          style={{ ...inputStyle, flex: 1, width: 0 }}
        />
        <Button label={codeSent ? '재전송' : '코드전송'} onClick={sendCode} disabled={verified || busy} style={smallButton} />
      </div>
    </div>
  );
}

function CodeRow() {
  const { fields, setField, verified, codeSent, timeLeft, verifyCode, busy } = useAuth();
  return (
    <div className="auth-row">
      <label htmlFor="auth-code">인증코드:</label>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <input
          id="auth-code" name="check" autoComplete="one-time-code" maxLength={5}
          placeholder={codeSent ? '5자리' : '코드를 먼저 전송해주세요'}
          value={fields.check ?? ''} disabled={verified || !codeSent}
          onChange={(e) => setField('check', e.target.value)}
          style={{ ...inputStyle, flex: 1, width: 0 }}
        />
        {codeSent && !verified && (
          <span style={{ fontSize: 13, color: timeLeft === 0 ? '#c0263f' : undefined }}>{timeLeft ? formatTime(timeLeft) : '만료'}</span>
        )}
        <Button label={verified ? '인증완료' : '확인'} onClick={verifyCode} disabled={verified || !codeSent || busy} style={smallButton} />
      </div>
    </div>
  );
}

function PasswordSteps() {
  const { passwordStep } = useAuth();
  if (passwordStep === 'done') return <SectionTitle text="비밀번호가 재설정되었습니다. 새 비밀번호로 로그인해주세요." />;
  if (passwordStep === 'code') {
    return (
      <>
        <SectionTitle text="이메일로 받은 인증코드를 입력해주세요." />
        <InputField fieldKey="code" label="인증코드" placeholder="5자리" maxLength={5} />
      </>
    );
  }
  if (passwordStep === 'reset') {
    return (
      <>
        <SectionTitle text="새 비밀번호를 입력해주세요." />
        <InputField fieldKey="pw" label="비밀번호" fieldType="password" placeholder="8~20자" maxLength={20} />
        <InputField fieldKey="checkingPw" label="재입력" fieldType="password" maxLength={20} />
      </>
    );
  }
  return (
    <>
      <SectionTitle text="가입할 때 사용한 아이디와 이메일을 입력해주세요." />
      <InputField fieldKey="userId" label="아이디" maxLength={16} />
      <InputField fieldKey="email" label="이메일" fieldType="email" placeholder="example@email.com" />
    </>
  );
}

function PasswordButtons() {
  const { passwordStep, submit, goLogin, busy } = useAuth();
  if (passwordStep === 'done') return <ButtonBar><Button label="로그인하러 가기" onClick={goLogin} /></ButtonBar>;
  const label = { email: '코드 받기', code: '확인', reset: '재설정' }[passwordStep];
  return (
    <ButtonBar>
      <Button label="뒤로" onClick={goLogin} />
      <Button label={label} onClick={submit} disabled={busy} />
    </ButtonBar>
  );
}

function SavedProfile() {
  const { savedUser, enterAsSavedUser, goLogin } = useAuth();
  return (
    <>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <button
          onClick={enterAsSavedUser}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 32px',
            background: t.color.lightPrimary, boxShadow: t.shadow.buttonUp, fontFamily: t.font.family,
          }}
        >
          <img
            src={savedUser?.profile || DEFAULT_PROFILE} alt=""
            style={{ width: 96, height: 96, objectFit: 'cover', background: '#fff', border: `3px solid ${t.color.titleBar}` }}
          />
          <span style={{ fontSize: 18 }}>{savedUser?.name}</span>
          <span style={{ fontSize: 13, color: '#8a4d86' }}>눌러서 계속하기</span>
        </button>
      </div>
      <ButtonBar><Button label="다른 계정으로 로그인" onClick={goLogin} /></ButtonBar>
    </>
  );
}

const widgets = {
  AuthLogo: Logo,
  AuthPinkBar: PinkBar,
  AuthFormArea: FormArea,
  AuthButtonBar: ButtonBar,
  AuthInputField: InputField,
  AuthMessage: Message,
  AuthSectionTitle: SectionTitle,
  AuthEmailRow: EmailRow,
  AuthCodeRow: CodeRow,
  AuthPasswordSteps: PasswordSteps,
  AuthPasswordButtons: PasswordButtons,
  AuthSavedProfile: SavedProfile,
};

Object.entries(widgets).forEach(([name, widget]) => {
  defaultRegistry.register(name, widget as unknown as React.ComponentType<Record<string, unknown>>);
});
