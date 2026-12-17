/**
 * 로컬 모드의 견본 데이터.
 * 사용자는 지어낸 것이고, 추모관은 실제 애니메이션 캐릭터다. 나이·사인·사망일은 조사로 확인한 값만 쓰고
 * (사망일은 그 죽음이 처음 공개된 날), 본문·추모글·마지막 한마디는 원작 대사를 옮기지 않고 새로 썼다.
 * 초상화(`public/assets/characters/`)도 직접 그린 픽셀 그림이다.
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

export type RealAnimeName = (typeof REAL_ANIMES)[number]['name'];

export interface SampleCharacter {
  key: string;
  anime: RealAnimeName;
  name: string;
  /** 작중에서 밝혀지지 않았으면 null */
  age: number | null;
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

const RENGOKU = `<목차>무한열차</목차>
귀살대의 염주(炎柱). 무한열차에서 승객 이백 명을 한 명도 잃지 않고 지켜 낸 직후, 상현 3 아카자와 맞섰다.
<강조>해가 뜰 때까지</강조> 물러서지 않았고, 아카자는 끝내 햇빛을 피해 달아났다.
<다음 />
<목차>남긴 것</목차>
그의 칼날밑은 동생 센쥬로의 손을 거쳐 탄지로의 새 칼에 달린다.`;

const NANAMI = `<목차>시부야</목차>
회사원 출신의 1급 주술사. 시부야 사변에서 크게 다친 몸으로 싸움을 이어 가다 <강조>마히토의 손에</강조> 숨을 거뒀다.
<다음 />
<목차>쉬고 싶던 곳</목차>
일을 그만두면 말레이시아 쿠안탄의 바닷가에서 읽고 싶던 책을 쌓아 두고 살 생각이었다.`;

const HUGHES = `<목차>전화 부스</목차>
중앙 군법회의소의 중령. 군 상층부의 음모를 알아채고 알리려다 <강조>공중전화 부스에서</강조> 총에 맞았다. 범인은 아내 그레이시아의 모습을 하고 있었다.
<다음 />
<목차>가족</목차>
틈만 나면 딸 엘리시아의 사진을 꺼내 보이던 사람. 장례식에서 엘리시아가 던진 질문에 아무도 대답하지 못했다.`;

const KAJI = `<목차>수박밭</목차>
NERV 특수감찰부 소속의 삼중 스파이. 붙잡혀 있던 후유츠키를 빼낸 뒤 <강조>한 발의 총소리</강조>와 함께 사라졌다. 쏜 사람은 끝내 밝혀지지 않았다.
<다음 />
<목차>남긴 것</목차>
미사토의 자동응답기에 남긴 마지막 메시지, 그리고 신지에게 보여 준 수박밭.`;

export const SAMPLE_MEMORIALS: SampleMemorial[] = [
  {
    key: 'himmel', anime: '장송의 프리렌', name: '힘멜', age: null,
    deathReason: '자연사(自然死)', causeOfDeathDetails: '노환', deathOfDay: '2020-04-28',
    saying: '언젠가 네가 혼자 걷게 되면, 이 길에 우리가 있었다는 걸 떠올려 줘.',
    creator: 'starlit_mj', daysAgo: 2,
    content: `<목차>마지막 유성우</목차>
마왕을 쓰러뜨린 용사 일행의 리더. 50년 만에 다시 모인 동료들과 <강조>반세기에 한 번 내리는 유성우</강조>를 함께 본 뒤, 얼마 지나지 않아 세상을 떠났다.
<다음 />
<목차>남은 사람</목차>
장례식에서 프리렌은 그를 더 알려고 하지 않았던 것을 처음으로 후회한다. 이야기는 거기서 시작된다.
그가 지나간 마을마다 그의 동상이 서 있다.`,
    bows: [['starlit_mj', 44], ['rewatcher', 31], ['haneul_s', 18], ['tofu_soup', 9], ['nightowl44', 2]],
    comments: [
      {
        userId: 'rewatcher', daysAgo: 2, likedBy: ['starlit_mj', 'tofu_soup', 'nightowl44'],
        content: '1화에 장례식이 나오는데 회차가 쌓일수록 더 슬퍼지는 이상한 작품이에요.',
        replies: [{ userId: 'starlit_mj', daysAgo: 1, content: '동상 나올 때마다 멈춰서 한 번씩 보게 돼요…' }],
      },
      { userId: 'haneul_s', daysAgo: 1, likedBy: ['rewatcher'], content: '용사님, 오늘 밤에도 별이 잘 보여요.' },
    ],
  },
  {
    key: 'rengoku', anime: '귀멸의 칼날', name: '렌고쿠 쿄쥬로', age: 20,
    deathReason: '타살(他殺)', causeOfDeathDetails: '상현 3 아카자와의 전투', deathOfDay: '2017-06-19',
    saying: '고개 숙이지 마라. 남은 길은 너희가 이어 가면 된다.',
    creator: 'tofu_soup', daysAgo: 4, content: RENGOKU,
    bows: [['tofu_soup', 38], ['pinkribbon', 27], ['lastpage', 21], ['starlit_mj', 6]],
    comments: [
      { userId: 'pinkribbon', daysAgo: 3, likedBy: ['tofu_soup', 'lastpage'], content: '극장에서 불 켜질 때까지 아무도 안 일어났던 거 기억나요.' },
    ],
    requests: [
      {
        userId: 'lastpage', daysAgo: 1,
        content: `${RENGOKU}\n<다음 />\n<목차>도시락</목차>\n열차에 타자마자 도시락을 연달아 비우며 한 개마다 맛있다고 외치던 사람이다.`,
      },
    ],
  },
  {
    key: 'ace', anime: '원피스', name: '포트거스 D. 에이스', age: 20,
    deathReason: '타살(他殺)', causeOfDeathDetails: '마린포드 전쟁에서 아카이누의 공격', deathOfDay: '2010-02-15',
    saying: '이만큼 아껴 준 사람들이 있었으니, 그걸로 됐다.',
    creator: 'nightowl44', daysAgo: 6,
    content: `<목차>마린포드</목차>
흰수염 해적단 2번대 대장. 처형대에서 풀려난 직후, 아카이누의 주먹으로부터 <강조>동생 루피를 감싸다</강조> 쓰러졌다.
<다음 />
<목차>형제</목차>
어린 시절 루피, 사보와 나눈 술잔의 약속은 그 뒤로도 루피가 다시 일어서는 이유가 된다.`,
    bows: [['nightowl44', 29], ['rewatcher', 22], ['tofu_soup', 14]],
    comments: [
      { userId: 'rewatcher', daysAgo: 5, likedBy: ['nightowl44'], content: '정주행할 때마다 마린포드 편 앞에서 한 번씩 쉬었다 갑니다.' },
    ],
  },
  {
    key: 'hughes', anime: '강철의 연금술사', name: '매스 휴즈', age: 29,
    deathReason: '타살(他殺)', causeOfDeathDetails: '군의 음모를 알아챈 뒤 피격', deathOfDay: '2004-03-27',
    saying: '딸 사진 한 장만 보고 가. 딱 한 장만.',
    creator: 'pinkribbon', daysAgo: 8, content: HUGHES,
    bows: [['pinkribbon', 25], ['haneul_s', 19], ['lastpage', 11]],
    comments: [
      { userId: 'haneul_s', daysAgo: 7, likedBy: ['pinkribbon', 'starlit_mj'], content: '사진 자랑 장면이 웃겼던 만큼 나중에 더 아팠어요.' },
    ],
    requests: [
      { userId: 'starlit_mj', daysAgo: 3, content: HUGHES.replace('중앙 군법회의소의 중령.', '중앙 군법회의소의 중령으로, 죽은 뒤 준장으로 추서되었다.') },
    ],
  },
  {
    key: 'jiraiya', anime: '나루토', name: '지라이야', age: 54,
    deathReason: '타살(他殺)', causeOfDeathDetails: '페인과의 전투', deathOfDay: '2007-12-25',
    saying: '이야기의 끝은 제자가 써 주겠지. 나는 여기까지면 충분하다.',
    creator: 'rewatcher', daysAgo: 11,
    content: `<목차>비의 마을</목차>
전설의 삼닌 중 한 명이자 나루토의 스승. 아카츠키의 리더 페인을 조사하러 홀로 비의 마을에 들어갔고, <강조>숨이 다하기 직전까지 정체의 단서를 남긴 채</강조> 물속으로 가라앉았다.
<다음 />
<목차>작가 지라이야</목차>
그가 쓴 첫 소설의 주인공 이름은 나루토였다.`,
    bows: [['rewatcher', 33], ['nightowl44', 20], ['starlit_mj', 12]],
    comments: [
      { userId: 'nightowl44', daysAgo: 10, likedBy: ['rewatcher'], content: '책 제목 이야기 나오는 장면에서 늘 무너집니다.' },
    ],
  },
  {
    key: 'itachi', anime: '나루토', name: '우치하 이타치', age: 21,
    deathReason: '병사(病死)', causeOfDeathDetails: '사스케와 싸우던 중 지병', deathOfDay: '2008-03-17',
    saying: '어떤 길을 가든 상관없다. 형은 끝까지 네 편이었다.',
    creator: 'lastpage', daysAgo: 13,
    content: `<목차>마지막 손가락</목차>
일족을 멸하고 아카츠키에 몸담았던 닌자. 동생 사스케와의 마지막 싸움 끝에 <강조>사스케의 이마를 가볍게 두드리고</강조> 쓰러졌다.
<다음 />
<목차>밝혀진 진실</목차>
그가 죽은 뒤에야 일족의 일이 마을의 명령이었고, 모든 선택이 사스케를 지키기 위한 것이었음이 드러난다.`,
    bows: [['lastpage', 30], ['tofu_soup', 30], ['pinkribbon', 15]],
    comments: [
      { userId: 'tofu_soup', daysAgo: 12, likedBy: ['lastpage', 'pinkribbon'], content: '처음 볼 때와 진실을 알고 다시 볼 때가 완전히 다른 사람입니다.' },
    ],
  },
  {
    key: 'l', anime: '데스노트', name: 'L', age: 25,
    deathReason: '타살(他殺)', causeOfDeathDetails: '데스노트에 이름이 적혀 심장마비', deathOfDay: '2005-02-21',
    saying: '사건은 아직 안 끝났습니다. 다음 사람이 이어 줄 거예요.',
    creator: 'nightowl44', daysAgo: 16,
    content: `<목차>마지막 의심</목차>
세계 최고의 탐정. 키라 수사본부에서 야가미 라이토를 끝까지 의심했지만, 사신 렘이 데스노트에 그의 이름을 적으면서 <강조>의자에서 미끄러지듯</강조> 쓰러졌다.
<다음 />
<목차>습관</목차>
의자 위에 쪼그려 앉고, 단것을 달고 살았다. 그의 일은 후계자 니어와 멜로가 잇는다.`,
    bows: [['nightowl44', 21], ['haneul_s', 16], ['rewatcher', 8]],
    comments: [
      { userId: 'haneul_s', daysAgo: 15, content: '케이크 한 조각 놓고 갑니다. 딸기는 빼지 않았어요.' },
    ],
  },
  {
    key: 'lelouch', anime: '코드 기아스', name: '를르슈 비 브리타니아', age: 18,
    deathReason: '타살(他殺)', causeOfDeathDetails: '제로 레퀴엠', deathOfDay: '2008-09-28',
    saying: '세상이 다음으로 나아가려면, 미움은 한 사람에게 모이면 된다.',
    creator: 'starlit_mj', daysAgo: 19,
    content: `<목차>제로 레퀴엠</목차>
신성 브리타니아 제국의 황제. 온 세상의 미움을 스스로에게 모은 뒤, 퍼레이드 한가운데서 <강조>제로의 가면을 쓴 스자쿠의 검</강조>에 찔렸다.
<다음 />
<목차>남은 사람</목차>
그의 죽음으로 전쟁이 멈추고, 동생 나나리는 그제야 오빠의 진심을 알아챈다.`,
    bows: [['starlit_mj', 26], ['pinkribbon', 17], ['lastpage', 17]],
    comments: [
      { userId: 'pinkribbon', daysAgo: 18, likedBy: ['starlit_mj'], content: '마지막 화를 본 날 밤에 잠을 못 잤어요.' },
    ],
  },
  {
    key: 'erwin', anime: '진격의 거인', name: '엘빈 스미스', age: null,
    deathReason: '타살(他殺)', causeOfDeathDetails: '짐승 거인의 투석', deathOfDay: '2016-08-09',
    saying: '우리가 여기서 쓰러져도, 누군가 이 길 끝에 닿는다면 헛되지 않다.',
    creator: 'haneul_s', daysAgo: 23,
    content: `<목차>마지막 돌격</목차>
조사병단 제13대 단장. 월 마리아 탈환 작전에서 짐승 거인의 투석을 뚫기 위해 신병들을 이끌고 <강조>맨 앞에서 말을 달렸다.</강조>
<다음 />
<목차>지하실</목차>
평생 품어 온 꿈은 에렌의 집 지하실에 닿는 것이었다. 그 꿈을 내려놓은 선택이 그의 마지막이 되었다.`,
    bows: [['haneul_s', 24], ['tofu_soup', 18], ['nightowl44', 7]],
    comments: [],
  },
  {
    key: 'kaji', anime: '신세기 에반게리온', name: '카지 료지', age: 30,
    deathReason: '타살(他殺)', causeOfDeathDetails: '정체를 알 수 없는 인물의 총격', deathOfDay: '1996-02-21',
    saying: '수박에 물 주는 걸 잊지 마. 그거면 돼.',
    creator: 'rewatcher', daysAgo: 27, content: KAJI,
    bows: [['rewatcher', 16], ['lastpage', 4]],
    comments: [
      { userId: 'rewatcher', daysAgo: 25, content: '자동응답기 장면은 소리를 줄이고 봐도 들려요.' },
    ],
    requests: [
      {
        userId: 'lastpage', daysAgo: 2,
        content: `${KAJI}
<다음 />
<목차>취미</목차>
본부 한구석에서 수박을 키웠다. 세상이 끝나 가는 중에도 물 주는 일은 거르지 않았다.`,
      },
      { userId: 'haneul_s', daysAgo: 1, content: KAJI.replace('쏜 사람은 끝내 밝혀지지 않았다.', '누가 쐈는지는 마지막 화까지 나오지 않는다.') },
    ],
  },
  {
    key: 'nanami', anime: '주술회전', name: '나나미 켄토', age: 28,
    deathReason: '타살(他殺)', causeOfDeathDetails: '시부야 사변에서 마히토에게', deathOfDay: '2020-09-07',
    saying: '초과 근무는 여기까지. 남은 일은 믿고 맡기겠습니다.',
    creator: 'tofu_soup', daysAgo: 31, content: NANAMI,
    bows: [['tofu_soup', 11], ['starlit_mj', 8], ['pinkribbon', 5]],
    comments: [
      { userId: 'starlit_mj', daysAgo: 30, likedBy: ['tofu_soup', 'haneul_s'], content: '오늘은 정시에 퇴근하세요, 나나미 씨.' },
    ],
    requests: [
      { userId: 'haneul_s', daysAgo: 6, content: NANAMI.replace('읽고 싶던 책을 쌓아 두고', '읽다 만 책을 마저 읽으며') },
    ],
  },
  {
    key: 'ai', anime: '최애의 아이', name: '호시노 아이', age: 20,
    deathReason: '타살(他殺)', causeOfDeathDetails: '자택에서 스토커의 습격', deathOfDay: '2020-06-25',
    saying: '거짓말도 끝까지 하면 사랑이 된다고 믿었어.',
    creator: 'pinkribbon', daysAgo: 38,
    content: `<목차>돔 공연 날</목차>
아이돌 그룹 B코마치의 센터. 첫 도쿄 돔 공연 날 아침, 집으로 찾아온 <강조>스토커의 칼에</강조> 찔렸다.
<다음 />
<목차>쌍둥이</목차>
마지막 순간까지 아쿠아와 루비를 걱정했고, 두 아이에게 처음으로 거짓 없는 사랑한다는 말을 남겼다.`,
    bows: [['pinkribbon', 22], ['starlit_mj', 22]],
    comments: [
      { userId: 'tofu_soup', daysAgo: 30, likedBy: ['pinkribbon'], content: '1화가 이렇게 끝날 줄은 몰랐습니다.' },
    ],
  },
];

export const SAMPLE_APPLICATIONS: ReadonlyArray<SampleCharacter & {
  userId: string; daysAgo: number; content: string; likedBy: readonly string[]; rejectedReason?: string;
}> = [
  {
    key: 'caesar', anime: '죠죠의 기묘한 모험', name: '시저 체펠리', age: 20,
    deathReason: '타살(他殺)', causeOfDeathDetails: '와무와의 결투', deathOfDay: '1988-09-27',
    saying: '마지막 숨까지 다 담았다. 이제 네 차례다, 죠죠.',
    userId: 'lastpage', daysAgo: 1, likedBy: ['nightowl44', 'rewatcher', 'haneul_s'],
    content: `<목차>마지막 비눗방울</목차>
파문 전사. 와무와의 결투에서 치명상을 입고도 <강조>해독제가 든 고리와 마지막 파문</강조>을 비눗방울에 담아 죠셉에게 남겼다.`,
  },
  {
    key: 'aki', anime: '체인소 맨', name: '하야카와 아키', age: null,
    deathReason: '타살(他殺)', causeOfDeathDetails: '총의 악마에게 몸을 빼앗긴 뒤', deathOfDay: '2020-08-03',
    saying: '눈 뭉쳐 와. 이번엔 안 봐준다.',
    userId: 'nightowl44', daysAgo: 4, likedBy: ['starlit_mj'],
    content: `<목차>눈싸움</목차>
공안 대마 특이 4과의 데블 헌터. 총의 악마에게 몸을 빼앗긴 채 덴지와 마주쳤고, 마지막 순간 <강조>덴지와 눈싸움을 하고 있다고</강조> 믿었다.`,
  },
  {
    key: 'spike', anime: '카우보이 비밥', name: '스파이크 스피겔', age: 27,
    deathReason: '불명사(不明死)', causeOfDeathDetails: '비셔스와의 결투 뒤 생사 불명', deathOfDay: '1999-04-24',
    saying: '빚은 다 갚았어. 이제 좀 쉬자.',
    userId: 'haneul_s', daysAgo: 10, likedBy: [],
    content: '마지막 화에서 비셔스와 싸운 뒤 계단에서 쓰러졌습니다. 이 정도면 추모관을 열어도 되지 않을까요?',
    rejectedReason: '작중에서 사망이 확정되지 않았습니다. 확정된 뒤 다시 신청해주세요.',
  },
];
