import { PduiParser } from '@windeath44/core/pdui';

type View = 'login' | 'signup' | 'findId' | 'findPassword';

const mkView = (children: any[]) => ({
  version: 1 as const,
  meta: { title: 'Auth' },
  root: {
    type: 'Container',
    props: { layout: 'vertical', gap: 0, style: { height: '100%' } },
    children: [
      { type: 'AuthLogo' },
      { type: 'AuthPinkBar' },
      {
        type: 'Container',
        props: { layout: 'vertical', gap: 0, style: { background: '#ffd3fb', flex: 1, position: 'relative' } },
        children,
      },
    ],
  },
});

const formWrap = (fields: any[], buttons: any[]) => mkView([
  { type: 'AuthFormArea', children: [...fields, { type: 'AuthErrorMsg' }] },
  { type: 'AuthButtonBar', children: buttons },
]);

export const viewDocs: Record<View, ReturnType<typeof PduiParser.parse>> = {
  login: PduiParser.parse(JSON.stringify(formWrap([
    { type: 'AuthInputField', props: { fieldKey: 'userId', label: '아이디' } },
    { type: 'AuthInputField', props: { fieldKey: 'password', label: '비밀번호', fieldType: 'password' } },
  ], [
    { type: 'Button', props: { label: '손님으로 입장' }, events: { onClick: 'handlers.guest' } },
    { type: 'Button', props: { label: '회원가입' }, events: { onClick: 'handlers.goSignup' } },
    { type: 'Button', props: { label: '아이디 찾기' }, events: { onClick: 'handlers.goFindId' } },
    { type: 'Button', props: { label: '비밀번호 찾기' }, events: { onClick: 'handlers.goFindPassword' } },
    { type: 'Button', props: { label: '로그인' }, events: { onClick: 'handlers.login' } },
  ]))),

  signup: PduiParser.parse(JSON.stringify(formWrap([
    { type: 'AuthInputField', props: { fieldKey: 'name', label: '사용자 이름' } },
    { type: 'AuthInputField', props: { fieldKey: 'userId', label: '아이디', placeholder: '6~16자' } },
    { type: 'AuthEmailRow' },
    { type: 'AuthCodeRow' },
    { type: 'AuthInputField', props: { fieldKey: 'pw', label: '비밀번호', fieldType: 'password', placeholder: '8~20자' } },
    { type: 'AuthInputField', props: { fieldKey: 'checkingPw', label: '비밀번호 재입력', fieldType: 'password' } },
  ], [
    { type: 'Button', props: { label: '확인' }, events: { onClick: 'handlers.signUp' } },
    { type: 'Button', props: { label: '취소' }, events: { onClick: 'handlers.goBack' } },
  ]))),

  findId: PduiParser.parse(JSON.stringify(formWrap([
    { type: 'AuthSectionTitle', props: { text: '아이디 찾기' } },
    { type: 'AuthInputField', props: { fieldKey: 'email', label: '이메일', placeholder: 'example@email.com' } },
    { type: 'AuthFindIdResult' },
  ], [
    { type: 'Button', props: { label: '발송' }, events: { onClick: 'handlers.findId' } },
    { type: 'Button', props: { label: '뒤로' }, events: { onClick: 'handlers.goBack' } },
  ]))),

  findPassword: PduiParser.parse(JSON.stringify(mkView([
    { type: 'AuthFormArea', children: [{ type: 'AuthPasswordStep' }, { type: 'AuthErrorMsg' }] },
    { type: 'AuthPasswordButtonBar' },
  ]))),
};
