import axios from 'axios';

/** 서버 ErrorCode의 message → 사용자에게 보여줄 문장 */
const MESSAGES: Record<string, string> = {
  'User Id already exists': '이미 사용 중인 아이디입니다.',
  'User email already exists': '이미 가입된 이메일입니다.',
  'User not found': '일치하는 사용자를 찾을 수 없습니다.',
  'Password validation failed': '비밀번호가 일치하지 않습니다.',
  'Email verification failed': '인증코드가 일치하지 않습니다.',
  'Email validation not found': '인증코드가 만료되었습니다. 다시 전송해주세요.',
  'Random string key not found': '인증코드가 일치하지 않거나 만료되었습니다.',
  'Admin permission required': '운영자만 사용할 수 있는 기능입니다.',
  'Memorial Not Found': '추모관을 찾을 수 없습니다.',
  'Memorial Pull Request Already Sent': '이미 같은 내용의 수정 요청이 있습니다.',
  'Memorial Pull Request Already Approved': '이미 병합된 수정 요청입니다.',
  'Memorial Comment Not Found': '이미 삭제된 추모글입니다.',
  'Only memorial chiefs can merge commits': '상주만 수정 요청을 처리할 수 있습니다.',
  'You have already bowed to this memorial within the last 24 hours': '절은 24시간마다 한 번 할 수 있습니다.',
  'Already memorial application': '이미 신청한 캐릭터입니다.',
  'Already memorialized': '이미 추모관이 있는 캐릭터입니다.',
  'Permission denied': '본인이 작성한 항목만 변경할 수 있습니다.',
  'Local storage quota exceeded': '브라우저 저장 공간이 부족합니다. 더 작은 이미지를 사용해주세요.',
};

export function getApiStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function describeApiError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;
  const body: unknown = error.response?.data;
  const message = typeof body === 'object' && body !== null && 'message' in body ? body.message : undefined;
  if (typeof message === 'string' && MESSAGES[message]) return MESSAGES[message];
  if (error.response?.status === 401) return '로그인이 필요합니다.';
  return fallback;
}
