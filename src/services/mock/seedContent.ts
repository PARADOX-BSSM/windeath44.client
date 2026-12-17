/**
 * 로컬 모드의 견본 데이터.
 * 작품·인물·사용자는 모두 지어낸 것이다. 실제 작품은 신청할 때 고를 수 있도록 제목과 장르만 담는다.
 */
export const SAMPLE_USERS = [
  { userId: 'starlit_mj', name: '별빛무지' },
  { userId: 'tofu_soup', name: '순두부' },
  { userId: 'nightowl44', name: '부엉이' },
  { userId: 'pinkribbon', name: '분홍리본' },
  { userId: 'rewatcher', name: '정주행중' },
  { userId: 'haneul_s', name: '하늘소' },
  { userId: 'lastpage', name: '마지막장' },
] as const;

export const SAMPLE_ANIMES = [
  { animeId: 1, name: '별이 지는 정거장', genres: ['SF', '드라마'] },
  { animeId: 2, name: '유리성의 기사단', genres: ['판타지', '액션'] },
  { animeId: 3, name: '여름 끝의 방송부', genres: ['학원', '일상'] },
  { animeId: 4, name: '심해 관측소 44', genres: ['미스터리', '스릴러'] },
  { animeId: 5, name: '마법소녀 사직서', genres: ['판타지', '코미디'] },
] as const;

export const REAL_ANIMES = [
  { name: '강철의 연금술사', genres: ['판타지', '액션'] },
  { name: '신세기 에반게리온', genres: ['SF', '드라마'] },
  { name: '원피스', genres: ['액션', '모험'] },
  { name: '나루토', genres: ['액션', '모험'] },
  { name: '블리치', genres: ['액션', '판타지'] },
  { name: '데스노트', genres: ['미스터리', '스릴러'] },
  { name: '코드 기아스', genres: ['SF', '액션'] },
  { name: '카우보이 비밥', genres: ['SF', '액션'] },
  { name: '클라나드', genres: ['드라마', '학원'] },
  { name: '소드 아트 온라인', genres: ['판타지', '액션'] },
  { name: '페이트 제로', genres: ['판타지', '액션'] },
  { name: '진격의 거인', genres: ['액션', '드라마'] },
  { name: '죠죠의 기묘한 모험', genres: ['액션', '모험'] },
  { name: '귀멸의 칼날', genres: ['액션', '판타지'] },
  { name: '주술회전', genres: ['액션', '판타지'] },
  { name: '체인소 맨', genres: ['액션', '판타지'] },
  { name: '최애의 아이', genres: ['드라마', '미스터리'] },
  { name: '장송의 프리렌', genres: ['판타지', '드라마'] },
] as const;

export interface SampleCharacter {
  key: string;
  animeId: number;
  name: string;
  age: number;
  deathReason: string;
  causeOfDeathDetails: string;
  deathOfDay: string;
  saying: string;
}

export interface SampleMemorial extends SampleCharacter {
  creator: string;
  daysAgo: number;
  content: string;
  /** [userId, 절 횟수] */
  bows: ReadonlyArray<readonly [string, number]>;
  comments: ReadonlyArray<{
    userId: string; content: string; daysAgo: number; likedBy?: readonly string[];
    replies?: ReadonlyArray<{ userId: string; content: string; daysAgo: number }>;
  }>;
  /** 상주의 확인을 기다리는 수정 요청 */
  requests?: ReadonlyArray<{ userId: string; content: string; daysAgo: number }>;
}

const YUNSEUL = `<목차>마지막 운행</목차>
44번 정거장의 역무원. 별이 떨어지기 시작한 밤, 마지막 열차의 문이 닫히지 않자 <강조>승강장에 남아 수동 레버를 붙잡은</강조> 사람이다.
열차가 출발한 뒤에도 안내 방송은 끊기지 않았고, 마지막 승객이 터널을 빠져나갈 때까지 이어졌다.
<다음 />
<목차>남겨진 것</목차>
후배 역무원이 발견한 근무 일지에는 매일 같은 문장이 적혀 있었다.
오늘도 무사히 전원 탑승.`;

const NARAE = `<목차>방송실의 마지막 사연</목차>
방송부 부장. 병을 숨긴 채 여름 축제 특집을 준비했고, <강조>녹음해 둔 마지막 방송</강조>이 개학 날 교실에 울려 퍼졌다.
<다음 />
<목차>좋아하던 것</목차>
미지근한 보리차, 낡은 LP, 그리고 점심시간 종이 치기 직전의 조용한 복도.`;

const HAON = `<목차>관측 일지 마지막 장</목차>
심해 관측소의 음향 분석가. 정체불명의 신호를 가장 먼저 알아들었고, 동료들에게 <강조>올라가라는 말</강조>만 남긴 채 격벽을 닫았다.`;

export const SAMPLE_MEMORIALS: SampleMemorial[] = [
  {
    key: 'yunseul', animeId: 1, name: '서윤슬', age: 27,
    deathReason: '타살(他殺)', causeOfDeathDetails: '정거장 붕괴', deathOfDay: '2044-08-31',
    saying: '이번 열차가 마지막입니다. 그러니까 꼭, 타세요.',
    creator: 'starlit_mj', daysAgo: 3, content: YUNSEUL,
    bows: [['starlit_mj', 44], ['rewatcher', 31], ['nightowl44', 12], ['tofu_soup', 9], ['haneul_s', 2]],
    comments: [
      {
        userId: 'rewatcher', daysAgo: 2, likedBy: ['starlit_mj', 'tofu_soup', 'nightowl44'],
        content: '11화 안내 방송에서 목소리가 한 번 떨리는 거, 세 번째 볼 때 알았어요.',
        replies: [{ userId: 'starlit_mj', daysAgo: 2, content: '저는 그 장면 이후로 지하철 안내 방송을 그냥 못 넘겨요…' }],
      },
      { userId: 'tofu_soup', daysAgo: 1, likedBy: ['rewatcher'], content: '오늘도 무사히 전원 탑승했습니다. 편히 쉬세요.' },
    ],
  },
  {
    key: 'narae', animeId: 3, name: '문나래', age: 18,
    deathReason: '병사(病死)', causeOfDeathDetails: '지병', deathOfDay: '2019-09-02',
    saying: '사연은 여기까지. 다음 곡은… 여러분이 골라 주세요.',
    creator: 'pinkribbon', daysAgo: 6, content: NARAE,
    bows: [['pinkribbon', 8], ['lastpage', 5]],
    comments: [
      { userId: 'lastpage', daysAgo: 5, likedBy: ['pinkribbon'], content: '엔딩곡이 부장이 고른 노래였다는 걸 크레디트 보고서야 알았습니다.' },
    ],
    requests: [
      {
        userId: 'rewatcher', daysAgo: 2,
        content: `${NARAE}\n<다음 />\n<목차>그 후의 방송부</목차>\n후배들은 매년 개학 날 점심에 부장이 남긴 녹음을 한 번씩 튼다.`,
      },
      {
        userId: 'haneul_s', daysAgo: 1,
        content: NARAE.replace('미지근한 보리차, 낡은 LP', '얼음 없는 보리차, 아버지의 LP'),
      },
    ],
  },
  {
    key: 'leon', animeId: 2, name: '레온 하르트만', age: 34,
    deathReason: '타살(他殺)', causeOfDeathDetails: '성문 방어 중 전사', deathOfDay: '1204-11-20',
    saying: '방패는 부서져도 된다. 뒤에 있는 것만 무사하면.',
    creator: 'tofu_soup', daysAgo: 9,
    content: `<목차>성문의 사흘</목차>
유리성 기사단의 부단장. 원군이 도착하기까지 <강조>사흘 밤낮으로 성문을 지켰다.</강조>
성문은 끝내 열리지 않았고, 그의 방패는 지금도 성벽에 걸려 있다.
<다음 />
<목차>평소의 모습</목차>
엄격한 훈련으로 악명 높았지만, 신입 기사들의 이름과 고향을 모두 외우고 있었다.`,
    bows: [['tofu_soup', 27], ['rewatcher', 21], ['haneul_s', 17], ['pinkribbon', 6]],
    comments: [
      { userId: 'haneul_s', daysAgo: 8, likedBy: ['tofu_soup', 'rewatcher'], content: '부단장님, 성문은 아직 닫혀 있습니다.' },
    ],
  },
  {
    key: 'haon', animeId: 4, name: '도하온', age: 29,
    deathReason: '불명사(不明死)', causeOfDeathDetails: '제7격벽 이후 연락 두절', deathOfDay: '2061-02-14',
    saying: '저 소리, 우리 이름을 부르고 있어요.',
    creator: 'nightowl44', daysAgo: 12, content: HAON,
    bows: [['nightowl44', 15], ['lastpage', 3]],
    comments: [
      { userId: 'nightowl44', daysAgo: 11, content: '격벽이 닫히는 장면에서 소리가 전부 사라지는 연출이 아직도 생각납니다.' },
    ],
    requests: [
      { userId: 'lastpage', daysAgo: 4, content: `${HAON}\n<다음 />\n<목차>남은 신호</목차>\n마지막 화 쿠키 영상에는 그가 쓰던 주파수가 다시 잡히는 모습이 나온다.` },
    ],
  },
  {
    key: 'mimi', animeId: 5, name: '미미 로제', age: 14,
    deathReason: '돌연사(突然死)', causeOfDeathDetails: '마력 고갈', deathOfDay: '2023-12-24',
    saying: '사직서는 처리됐죠? 그럼 이건 그냥, 제가 하고 싶어서 하는 거예요.',
    creator: 'pinkribbon', daysAgo: 15,
    content: `<목차>퇴사 다음 날</목차>
3년 차 마법소녀. 크리스마스이브에 정식으로 사직서를 냈지만, 다음 날 도시에 남은 마지막 결계를 <강조>무급으로</강조> 닫았다.
<다음 />
<목차>남긴 물건</목차>
다 쓴 변신 브로치와 쓰지 못한 연차 열흘.`,
    bows: [['pinkribbon', 19], ['starlit_mj', 13], ['tofu_soup', 13]],
    comments: [
      { userId: 'starlit_mj', daysAgo: 14, likedBy: ['pinkribbon', 'haneul_s'], content: '코미디인 줄 알고 봤다가 10화에서 무너졌습니다.' },
    ],
  },
  {
    key: 'baekya', animeId: 2, name: '백야', age: 412,
    deathReason: '자연사(自然死)', causeOfDeathDetails: '노환', deathOfDay: '1299-01-06',
    saying: '겨울이 길었지. 덕분에 봄을 사백 번이나 봤구나.',
    creator: 'haneul_s', daysAgo: 20,
    content: `<목차>마지막 겨울</목차>
유리성을 지켜 온 늙은 용. 전쟁이 아닌 <강조>평범한 노환</강조>으로 눈을 감은, 작품 안에서 거의 유일한 인물이다.
기사단은 사흘 동안 성의 모든 종을 울렸다.`,
    bows: [['haneul_s', 24], ['tofu_soup', 18], ['nightowl44', 7]],
    comments: [],
  },
  {
    key: 'seojin', animeId: 1, name: '한서진', age: 45,
    deathReason: '병사(病死)', causeOfDeathDetails: '우주 방사선 피폭', deathOfDay: '2043-03-11',
    saying: '지도는 완성됐다. 길을 잃는 건 이제 너희 자유야.',
    creator: 'rewatcher', daysAgo: 24,
    content: `<목차>항로도</목차>
별이 지는 순서를 처음으로 계산해 낸 항로 기술자. <강조>마지막 항로도의 여백</강조>에는 딸의 생일이 적혀 있었다.`,
    bows: [['rewatcher', 16], ['lastpage', 4]],
    comments: [
      { userId: 'rewatcher', daysAgo: 22, content: '여백의 날짜가 1화 첫 장면 날짜와 같다는 걸 뒤늦게 알았어요.' },
    ],
  },
  {
    key: 'iris', animeId: 2, name: '이리스 벨', age: 22,
    deathReason: '타살(他殺)', causeOfDeathDetails: '암살자의 화살', deathOfDay: '1204-11-17',
    saying: '봉화는 올렸어요. 그러니까 제 일은 끝.',
    creator: 'tofu_soup', daysAgo: 31,
    content: `<목차>봉화대</목차>
유리성의 전령. 화살을 맞은 뒤에도 탑을 올라 <강조>봉화를 올렸고</강조>, 그 불빛이 원군을 불렀다.`,
    bows: [['tofu_soup', 11], ['starlit_mj', 8], ['pinkribbon', 5]],
    comments: [],
  },
  {
    key: 'gyul', animeId: 5, name: '귤이', age: 3,
    deathReason: '자연사(自然死)', causeOfDeathDetails: '계약 종료', deathOfDay: '2023-12-25',
    saying: '뀨. (계약서 마지막 장에 적힌 발바닥 도장)',
    creator: 'starlit_mj', daysAgo: 38,
    content: `<목차>마스코트의 계약</목차>
미미의 계약 마스코트. 파트너의 마력이 다하면 함께 사라지는 조건을 <강조>처음부터 알고 있었다.</강조>`,
    bows: [['starlit_mj', 22], ['pinkribbon', 22]],
    comments: [
      { userId: 'tofu_soup', daysAgo: 30, likedBy: ['starlit_mj'], content: '귤이 간식 그릇이 마지막까지 채워져 있던 거 보셨나요.' },
    ],
  },
];

export const SAMPLE_APPLICATIONS: ReadonlyArray<SampleCharacter & {
  userId: string; daysAgo: number; content: string; likedBy: readonly string[]; rejectedReason?: string;
}> = [
  {
    key: 'taeo', animeId: 4, name: '강태오', age: 38,
    deathReason: '돌연사(突然死)', causeOfDeathDetails: '급격한 감압', deathOfDay: '2061-02-13',
    saying: '산소는 남았어. 시간이 없을 뿐이지.',
    userId: 'lastpage', daysAgo: 1, likedBy: ['nightowl44', 'rewatcher', 'haneul_s'],
    content: `<목차>상승 버튼</목차>
심해 관측소의 잠수정 조종사. 동료 네 명을 태운 구명정을 올려 보내고 <강조>수동 해치를 잠갔다.</강조>`,
  },
  {
    key: 'sohee', animeId: 3, name: '윤소희', age: 63,
    deathReason: '자연사(自然死)', causeOfDeathDetails: '노환', deathOfDay: '2021-04-05',
    saying: '방송실 열쇠는 늘 화분 밑에 둔다.',
    userId: 'pinkribbon', daysAgo: 4, likedBy: ['starlit_mj'],
    content: `<목차>방송실의 어른</목차>
방송부를 삼십 년 동안 지켜 준 고문 선생님. 폐부 서류에 <강조>끝까지 도장을 찍지 않았다.</강조>`,
  },
  {
    key: 'doyun', animeId: 1, name: '민도윤', age: 19,
    deathReason: '불명사(不明死)', causeOfDeathDetails: '행방불명', deathOfDay: '2044-08-31',
    saying: '먼저 가 있을게.',
    userId: 'haneul_s', daysAgo: 10, likedBy: [],
    content: '마지막 화에서 사라진 승객입니다.',
    rejectedReason: '작중에서 사망이 확정되지 않았습니다. 후속작 공개 후 다시 신청해주세요.',
  },
];
