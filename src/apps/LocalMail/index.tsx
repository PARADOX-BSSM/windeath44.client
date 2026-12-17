import { useEffect, useRef } from 'react';
import { useMarkReady } from '@windeath44/core/react';
import { useWindowManager } from '@windeath44/core/window';
import { useSession } from '../../services/auth/session';
import { subscribeLocalMail } from '../../services/mail/localMail';
import { fitWindow, getWorkArea } from '../../services/window/placement';
import { MailView } from './Widgets';

const PACKAGE_ID = 'service.local-mail';
const SIZE = { width: 340, height: 250 };

export const appManifest = {
  id: PACKAGE_ID,
  name: 'LocalMail',
  displayName: '로컬 메일함',
  version: '0.1.0',
  kind: 'service' as const,
  renderMode: 'hidden' as const,
  singleton: true,
  autoStart: true,
  priority: 'high' as const,
  icon: '/assets/apps/community.svg',
  showOnDesktop: false,
  showInMenu: false,
  get component() { return LocalMailService; },
};

/** 로컬 모드에서 보낸 인증 메일을 화면 오른쪽 위 창으로 보여준다. */
export function LocalMailService({ pid }: { pid?: number }) {
  const markReady = useMarkReady();
  const wm = useWindowManager();
  const wmRef = useRef(wm);
  wmRef.current = wm;

  useEffect(() => { if (pid) markReady(pid); }, [pid, markReady]);

  useEffect(() => subscribeLocalMail((mail) => {
    const { open, close, findByPackageId } = wmRef.current;
    const previous = findByPackageId(PACKAGE_ID);
    if (previous) close(previous.id);
    const windowId = open({
      pid: pid ?? 0,
      packageId: PACKAGE_ID,
      title: '로컬 메일함',
      icon: appManifest.icon,
      ...fitWindow(SIZE, { x: getWorkArea().width, y: 0 }),
      resizable: false,
      children: <MailView mail={mail} onClose={() => wmRef.current.close(windowId)} />,
    });
  }), [pid]);

  // 로그인했다면 인증 메일은 볼일이 끝난 것이다.
  const { isLoggedIn } = useSession();
  useEffect(() => {
    if (!isLoggedIn) return;
    const mailWindow = wmRef.current.findByPackageId(PACKAGE_ID);
    if (mailWindow) wmRef.current.close(mailWindow.id);
  }, [isLoggedIn]);

  return null;
}
