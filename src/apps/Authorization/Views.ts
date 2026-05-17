import { PduiParser } from '@windeath44/core/pdui';
import type { ViewManagerConfig } from '@windeath44/core/router';
import loginPage from './Pages/login.pdui.json';
import signupPage from './Pages/signup.pdui.json';
import findIdPage from './Pages/findId.pdui.json';
import findPasswordPage from './Pages/findPassword.pdui.json';
import profileSelectPage from './Pages/profileSelect.pdui.json';

export type AuthView = 'login' | 'signup' | 'findId' | 'findPassword' | 'profileSelect';

export const authViewConfig: ViewManagerConfig<AuthView> = {
  views: [
    { name: 'profileSelect', pduiDocument: PduiParser.parse(JSON.stringify(profileSelectPage)) },
    { name: 'login', pduiDocument: PduiParser.parse(JSON.stringify(loginPage)) },
    { name: 'signup', pduiDocument: PduiParser.parse(JSON.stringify(signupPage)) },
    { name: 'findId', pduiDocument: PduiParser.parse(JSON.stringify(findIdPage)) },
    { name: 'findPassword', pduiDocument: PduiParser.parse(JSON.stringify(findPasswordPage)) },
  ],
  initialView: 'login',
};
