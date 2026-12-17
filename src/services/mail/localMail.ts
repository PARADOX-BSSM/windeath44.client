/**
 * 로컬 모드의 메일 배달.
 * 실제 메일을 보낼 서버가 없으므로 화면의 "로컬 메일함"으로 전달한다.
 * 인증코드 원문이 저장소에 남지 않도록 메모리에서만 다룬다.
 */
export interface LocalMail {
  to: string;
  subject: string;
  body: string;
  /** 복사 버튼으로 제공할 값 (인증코드·아이디) */
  value?: string;
}

type Listener = (mail: LocalMail) => void;

const listeners = new Set<Listener>();

export function deliverLocalMail(mail: LocalMail): void {
  listeners.forEach((listener) => listener(mail));
}

export function subscribeLocalMail(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
