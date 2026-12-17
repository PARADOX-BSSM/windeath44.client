export interface DefaultNotificationData {
  title: string;
  content: string;
  is_image: boolean;
  created_at: string;
}

export const DEFAULT_NOTIFICATIONS: DefaultNotificationData[] = [
  {
    title: '[안내] 로컬 모드로 운영됩니다',
    content: [
      '최애의 사인은 이제 서버 없이, 지금 보고 계신 브라우저 안에서만 동작합니다.',
      '',
      '· 계정, 추모글, 절 기록, 신청 내역은 이 브라우저에만 저장됩니다.',
      '· 비밀번호와 이메일, 로그인 토큰은 원문 대신 해시로 저장됩니다.',
      '· 브라우저 데이터를 지우면 함께 사라지며, 다른 기기와 공유되지 않습니다.',
      '· 인증 메일은 실제로 발송되지 않고 화면의 「로컬 메일함」에 도착합니다.',
      '· 이 브라우저에서 처음 만든 계정은 추모관 신청을 승인하는 운영자를 겸합니다.',
      '',
      '처음부터 보이는 추모관과 사용자는 모두 견본으로 만든 가상의 인물입니다.',
    ].join('\n'),
    is_image: false,
    created_at: '2026-12-17T09:00:00',
  },
  {
    title: '서비스 점검 안내_2025_11_21',
    content: '/assets/notifications/no4.png',
    is_image: true,
    created_at: '2025-11-21T10:17:00',
  },
  {
    title: '[공지] 정식 출시 안내 및 데이터 초기화 공지',
    content: '/assets/notifications/no3.png',
    is_image: true,
    created_at: '2025-11-05T10:10:00',
  },
  {
    title: '서비스 복구 안내',
    content: '/assets/notifications/no2.png',
    is_image: true,
    created_at: '2025-11-04T08:35:00',
  },
  {
    title: '서버 점검 안내_2025_10_29',
    content: '/assets/notifications/no1.png',
    is_image: true,
    created_at: '2025-10-29T19:55:00',
  },
];
