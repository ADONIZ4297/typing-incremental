// 5단계 단어 희귀도 (0: 일반 ~ 4: 전설). 황금/무지개 변이와 곱연산으로 결합됨
const RARITIES = [
  { id: 'common',    name: '일반', stars: '',     rateMult: 1,  xpMult: 1,  color: '#ad8757', bg: '#e8d6b5' },
  { id: 'uncommon',  name: '고급', stars: '★',    rateMult: 2,  xpMult: 2,  color: '#4ca87a', bg: '#3e8f67' },
  { id: 'rare',      name: '희귀', stars: '★★',   rateMult: 4,  xpMult: 4,  color: '#4f8fd9', bg: '#3772b8' },
  { id: 'epic',      name: '영웅', stars: '★★★',  rateMult: 9,  xpMult: 8,  color: '#a468d9', bg: '#7d47b0' },
  { id: 'legendary', name: '전설', stars: '★★★★', rateMult: 20, xpMult: 18, color: '#e05252', bg: '#b83232' }
];

// 기본 동물사전 50단어 (js/words-animal.js가 없을 때의 안전장치)
const ANIMAL_FALLBACK = '고양이 강아지 토끼 거북이 다람쥐 고래 펭귄 원숭이 왜가리 닭 호랑이 사자 코끼리 기린 곰 여우 늑대 사슴 돼지 오리 거위 참새 판다 악어 하마 코뿔소 얼룩말 수달 두더지 고슴도치 소 말 양 염소 고릴라 침팬지 캥거루 코알라 낙타 표범 치타 너구리 오소리 부엉이 독수리 앵무새 비둘기 까마귀 상어 문어';

// 주제별 사전. 단어는 서로 겹치지 않고, tiers[0..4]가 5단계 희귀도별 단어 풀.
const DICTS = [
  { id: 'animal', name: '동물사전', rate: 1, cost: 1, unlockNeed: 50,
    icon: '🐾',
    color: '#9c3b2e', hi: '#e07a5f', dark: '#541c15',
    tiers: typeof ANIMAL_TIERS !== 'undefined' ? ANIMAL_TIERS : [ANIMAL_FALLBACK, '', '', '', ''] },
  { id: 'plant', name: '식물사전', rate: 2, cost: 3,
    icon: '🌿',
    color: '#2e6a4a', hi: '#68b57d', dark: '#173a27',
    words: '나무 해바라기 민들레 장미 튤립 국화 벚꽃 개나리 진달래 무궁화 코스모스 나팔꽃 수선화 소나무 은행나무 단풍나무 대나무 버드나무 선인장 고사리 잔디 클로버 연꽃 백합 제비꽃 카네이션 수국 동백꽃 억새 감나무 매화 목련 난초 모란 작약 철쭉 라일락 라벤더 안개꽃 봉선화 채송화 접시꽃 할미꽃 금잔디 맨드라미 달맞이꽃 메꽃 프리지어 아카시아 히아신스 데이지 팬지 베고니아 제라늄 수련 부레옥잠 갈대 강아지풀 질경이 냉이 쑥 토끼풀 담쟁이 칡 등나무 느티나무 잣나무 전나무 향나무 참나무 자작나무 플라타너스 야자수 밤나무 대추나무 뽕나무 이끼 알로에 파리지옥 인삼' },
  { id: 'food', name: '음식사전', rate: 3, cost: 5,
    icon: '🍜',
    color: '#34527a', hi: '#6c96cc', dark: '#1b2c45',
    words: '과일 커피 우유 사과 포도 수박 딸기 참외 김치 라면 만두 국수 떡볶이 붕어빵 비빔밥 불고기 김밥 된장 두부 바나나 복숭아 케이크 빵 떡 피자 치즈 초콜릿 감자 고구마 옥수수 배 귤 감 자두 살구 앵두 망고 멜론 키위 레몬 오렌지 파인애플 블루베리 체리 석류 무화과 대추 밤 호두 땅콩 아몬드 당근 양파 마늘 대파 배추 상추 시금치 오이 호박 가지 고추 콩나물 버섯 미역 김 계란 밥 죽 냉면 칼국수 수제비 잡채 갈비 삼겹살 족발 보쌈 순대 어묵 튀김 호떡 김치찌개 된장찌개 순두부찌개 부대찌개 삼계탕 설렁탕 갈비탕 육개장 떡국 미역국 볶음밥 오므라이스 카레 돈가스 초밥 우동 짜장면 짬뽕 탕수육 스파게티 햄버거 샌드위치 샐러드 스테이크 핫도그 치킨 도넛 쿠키 사탕 젤리 아이스크림 팥빙수 식혜 수정과 홍차 녹차 주스 콜라 사이다' },
  { id: 'thing', name: '물건사전', rate: 4, cost: 7,
    icon: '📦',
    color: '#946624', hi: '#e0ad58', dark: '#4f350f',
    words: '의자 침대 소파 옷장 서랍 거울 시계 달력 커튼 이불 베개 담요 방석 양탄자 전등 촛불 램프 냉장고 세탁기 청소기 선풍기 에어컨 가습기 다리미 텔레비전 라디오 컴퓨터 키보드 마우스 모니터 프린터 전화기 이어폰 카메라 충전기 숟가락 젓가락 포크 국자 주걱 프라이팬 주전자 도마 접시 그릇 컵 유리잔 쟁반 항아리 도시락 병따개 수세미 행주 연필 볼펜 만년필 공책 가위 풀 자석 테이프 스테이플러 클립 봉투 우표 엽서 종이 색종이 붓 물감 크레파스 칠판 책가방 필통 책갈피 신문 잡지 지도 지구본 돋보기 현미경 나침반 온도계 저울 계산기 주판 줄자 컴퍼스 망치 톱 못 나사 드라이버 펜치 사다리 삽 곡괭이 도끼 밧줄 철사 전선 손전등 건전지 자물쇠 양동이 빗자루 쓰레받기 걸레 수건 비누 칫솔 치약 면도기 손톱깎이 휴지 우산 지팡이 모자 안경 장갑 양말 신발 구두 운동화 장화 슬리퍼 외투 바지 단추 지퍼 허리띠 넥타이 손수건 지갑 반지 목걸이 팔찌 배낭 여행가방 자전거 자동차 오토바이 기타 피아노 첼로 북 장구 꽹과리 피리 하모니카 트럼펫 인형 팽이 연 윷 바둑판 주사위 농구공 축구공 야구방망이' },
  { id: 'world', name: '세계사전', rate: 6, cost: 12,
    icon: '🌍',
    color: '#266c73', hi: '#59b5bd', dark: '#123a40',
    words: '대한민국 일본 중국 몽골 대만 베트남 태국 라오스 캄보디아 미얀마 말레이시아 싱가포르 인도네시아 필리핀 브루나이 동티모르 인도 네팔 부탄 방글라데시 스리랑카 몰디브 파키스탄 아프가니스탄 이란 이라크 시리아 레바논 요르단 이스라엘 사우디아라비아 쿠웨이트 바레인 카타르 오만 예멘 튀르키예 카자흐스탄 우즈베키스탄 키르기스스탄 타지키스탄 투르크메니스탄 조지아 아르메니아 아제르바이잔 러시아 우크라이나 벨라루스 폴란드 체코 슬로바키아 헝가리 루마니아 불가리아 그리스 알바니아 세르비아 크로아티아 슬로베니아 몬테네그로 오스트리아 스위스 독일 프랑스 영국 아일랜드 네덜란드 벨기에 룩셈부르크 모나코 스페인 포르투갈 안도라 이탈리아 바티칸 산마리노 몰타 키프로스 덴마크 노르웨이 스웨덴 핀란드 아이슬란드 에스토니아 라트비아 리투아니아 이집트 리비아 튀니지 알제리 모로코 수단 에티오피아 케냐 탄자니아 우간다 르완다 소말리아 세네갈 가나 나이지리아 카메룬 가봉 콩고 앙골라 잠비아 짐바브웨 모잠비크 나미비아 보츠와나 마다가스카르 모리셔스 세이셸 라이베리아 코트디부아르 캐나다 미국 멕시코 과테말라 온두라스 엘살바도르 니카라과 코스타리카 파나마 쿠바 아이티 바하마 콜롬비아 에콰도르 페루 볼리비아 브라질 우루과이 아르헨티나 칠레 호주 피지 사모아 통가 팔라우 서울 부산 인천 광주 대전 울산 제주 오사카 교토 삿포로 후쿠오카 상하이 홍콩 마카오 타이베이 하노이 호찌민 마닐라 뉴델리 뭄바이 두바이 이스탄불 바르샤바 프라하 부다페스트 비엔나 뮌헨 파리 마르세유 런던 더블린 암스테르담 브뤼셀 제네바 로마 밀라노 베네치아 피렌체 마드리드 바르셀로나 리스본 코펜하겐 오슬로 스톡홀름 헬싱키 나이로비 케이프타운 뉴욕 시카고 보스턴 시애틀 샌프란시스코 라스베이거스 마이애미 하와이 토론토 몬트리올 시드니 멜버른 상파울루' },
  { id: 'idiom', name: '사자성어사전', rate: 8, cost: 25,
    icon: '📜',
    color: '#6b3e75', hi: '#b57dc2', dark: '#391f40',
    words: '가가호호 각골난망 각양각색 감개무량 감언이설 갑론을박 개과천선 거두절미 견물생심 견원지간 결자해지 결초보은 경거망동 계란유골 고군분투 고진감래 공명정대 과대망상 과유불급 관포지교 괄목상대 교각살우 교언영색 구사일생 구우일모 군계일학 권모술수 권불십년 권선징악 금상첨화 금시초문 금의환향 금지옥엽 기고만장 기사회생 기상천외 기승전결 낙화유수 난공불락 난형난제 남가일몽 남녀노소 낭중지추 내우외환 노심초사 녹의홍상 논공행상 누란지위 다다익선 다사다난 다재다능 단도직입 대기만성 대동소이 대의명분 독불장군 독야청청 동고동락 동문서답 동병상련 동분서주 동상이몽 두문불출 등하불명 등화가친 마이동풍 막상막하 막역지우 만사형통 만장일치 망양보뢰 면종복배 명불허전 명실상부 명약관화 목불식정 무념무상 무릉도원 무용지물 무위도식 문방사우 문전성시 미사여구 박장대소 박학다식 반신반의 반포지효 발본색원 배은망덕 백골난망 백년대계 백년해로 백발백중 백전백승 백절불굴 부전자전 부화뇌동 분골쇄신 불가사의 불철주야 비일비재 사면초가 사상누각 사생결단 사필귀정 산전수전 산해진미 살신성인 삼고초려 삼삼오오 삼라만상 상부상조 새옹지마 선견지명 선공후사 설상가상 설왕설래 소탐대실 속수무책 솔선수범 수수방관 수어지교 수주대토 순망치한 승승장구 시기상조 시시비비 시종일관 식자우환 신출귀몰 심기일전 심사숙고 십시일반 십중팔구 아전인수 안분지족 안하무인 애지중지 양두구육 양자택일 어부지리 어불성설 언중유골 언행일치 역지사지 연목구어 오리무중 오매불망 오비이락 오합지졸 온고지신 와신상담 외유내강 요지부동 용두사미 용호상박 우공이산 우문현답 우왕좌왕 우유부단 우이독경 위풍당당 유구무언 유비무환 유유상종 유유자적 유일무이 은인자중 음덕양보 이구동성 이실직고 이심전심 이열치열 인과응보 인산인해 인지상정 일거양득 일망타진 일맥상통 일목요연 일사천리 일석이조 일심동체 일취월장 일편단심 일확천금 임기응변 임전무퇴 입신양명 자격지심 자급자족 자수성가 자업자득 자초지종 자포자기 자화자찬 작심삼일 장유유서 적반하장 적재적소 전광석화 전대미문 전화위복 절차탁마 점입가경 조강지처 조삼모사 좌불안석 좌지우지 좌충우돌 주객전도 주경야독 주마간산 죽마고우 중구난방 지성감천 지피지기 진수성찬 진퇴양난 천고마비 천군만마 천방지축 천생연분 천신만고 천차만별 천하무적 청산유수 청천벽력 청출어람 초지일관 촌철살인 측은지심 칠전팔기 침소봉대 타산지석 탁상공론 토사구팽 파란만장 파죽지세 팔방미인' }
].map(p => {
  const tiers = (p.tiers ? p.tiers : [p.words, '', '', '', '']).map(s =>
    Array.isArray(s) ? s.filter(Boolean) : String(s || '').trim().split(/\s+/).filter(Boolean)
  );
  const rarityOf = new Map();
  tiers.forEach((list, r) => list.forEach(w => rarityOf.set(w, r)));
  const words = tiers.flat();
  const hasTiers = tiers.slice(1).some(list => list.length > 0);
  return { ...p, tiers, words, rarityOf, hasTiers, unlockNeed: p.unlockNeed ? Math.min(p.unlockNeed, words.length) : words.length };
});
const SHIELD_EVERY = 10;   // 단어를 이만큼 뽑을 때마다 오타 방어를 다시 채움
// 없어진 옛날 팩을 뜯은 채 저장돼 있으면 그때 가격을 돌려줌
const OLD_REFUND = { chosung: 10, word: 50, sentence: 200 };

// 레벨업 스킬트리 (3갈래: left 실력 연계 · center 어휘 감별 · right 수집·행운)
const SKILLS = [
  // 중앙 줄기: 희귀도 해금 및 출현율
  { id: 'tier1', name: '고급 감별', branch: 'center', row: 0, col: 1, max: 5, req: null,
    effect: n => `고급(★) 가중치 +${n * 14}` },
  { id: 'tier2', name: '희귀 해금', branch: 'center', row: 1, col: 1, max: 5, req: { id: 'tier1', lv: 1 },
    effect: n => n ? `희귀(★★) 해금 · 가중치 ${7 + (n - 1) * 8}` : 'Lv.1에 희귀(★★) 단어 해금' },
  { id: 'tier3', name: '영웅 해금', branch: 'center', row: 2, col: 1, max: 5, req: { id: 'tier2', lv: 1 },
    effect: n => n ? `영웅(★★★) 해금 · 가중치 ${3.5 + (n - 1) * 4.5}` : 'Lv.1에 영웅(★★★) 단어 해금' },
  { id: 'tier4', name: '전설 해금', branch: 'center', row: 3, col: 1, max: 5, req: { id: 'tier3', lv: 1 },
    effect: n => n ? `전설(★★★★) 해금 · 가중치 ${(1.5 + (n - 1) * 2).toFixed(1)}` : 'Lv.1에 전설(★★★★) 단어 해금' },
  { id: 'prune', name: '흔한 어휘 거르기', branch: 'center', row: 4, col: 1, max: 5, req: { id: 'tier3', lv: 2 },
    effect: n => `일반 단어 비중 -${n * 15}%` },

  // 왼쪽 가지: 실력 연계
  { id: 'comboRarity', name: '콤보 공명', branch: 'left', row: 1, col: 0, max: 5, req: { id: 'tier1', lv: 1 },
    effect: n => `콤보 1당 희귀+ 가중치 +${(n * 1.5).toFixed(1)}%` },
  { id: 'perfectPromote', name: '완벽 승급', branch: 'left', row: 2, col: 0, max: 5, req: { id: 'comboRarity', lv: 1 },
    effect: n => `완벽 등록 시 ${n * 12}%로 다음 뽑기 +1등급` },
  { id: 'longHunter', name: '장문 사냥꾼', branch: 'left', row: 3, col: 0, max: 4, req: { id: 'perfectPromote', lv: 1 },
    effect: n => `4글자+ 희귀 이상 XP +${n * 30}% · 방어 충전` },

  // 오른쪽 가지: 도감 수집 & 행운
  { id: 'newMagnet', name: '미등록 레이더', branch: 'right', row: 1, col: 2, max: 5, req: { id: 'tier1', lv: 1 },
    effect: n => `미등록 새 단어 출현 가중치 +${n * 45}%` },
  { id: 'pity', name: '희귀 천장', branch: 'right', row: 2, col: 2, max: 5, req: { id: 'newMagnet', lv: 1 },
    effect: n => n ? `일반/고급 ${14 - 2 * n}장마다 희귀+ 확정` : '일정 횟수마다 희귀 이상 확정' },
  { id: 'dualLuck', name: '이중 행운', branch: 'right', row: 3, col: 2, max: 5, req: { id: 'pity', lv: 1 },
    effect: n => `희귀+ 단어 황금·무지개 확률 +${n * 30}%` }
];
const SKILL_MAP = Object.fromEntries(SKILLS.map(s => [s.id, s]));
const xpNeed = lv => Math.round(35 * Math.pow(1.23, lv - 1));

// 연쇄 완성이 닿는 범위. r: 책상 칸으로 잰 거리
const RANGES = [{ name: '상하좌우', r: 1 }, { name: '주변 8칸', r: 1.5 }, { name: '2칸', r: 2.3 }, { name: '3칸', r: 3.2 }, { name: '책상 전체', r: Infinity }];
// 연쇄 완성 스킬 쿨타임(초): 1레벨 20초에서 레벨마다 2초씩 줄어 10레벨 2초
const chainCooldown = n => n ? 22 - 2 * n : 0;

// 업그레이드: 가격 = round(base * growth^레벨)
const UPGRADES = [
  { id: 'click', name: '눌러서 등록', base: 30, growth: 1, max: 1, effect: () => '다 친 카드를 누르면 등록' },
  { id: 'enter', name: 'Enter로 등록', base: 150, growth: 1, max: 1, effect: () => 'Enter: 다 친 단어 바로 등록' },
  { id: 'keydraw', name: 'Space로 뽑기', base: 50, growth: 1, max: 1, effect: () => 'Space: 고른 사전에서 단어 뽑기' },
  { id: 'toss', name: 'Backspace로 모두 버리기', base: 80, growth: 1, max: 1, effect: () => '빈칸에서 Backspace: 책상의 카드 전부 버림' },
  { id: 'draw', name: '책상 자리', base: 40, growth: 1.35, max: 29, effect: n => `단어 ${n + 1}개씩` },
  { id: 'chain', name: '연쇄 완성', base: 120, growth: 1.7, max: 10, effect: n => n ? `쿨타임 ${chainCooldown(n)}초` : '없음' },
  { id: 'range', name: '연쇄 완성 범위', base: 200, growth: 3, max: RANGES.length - 1, effect: n => RANGES[n].name },
  { id: 'rate', name: '기본 단가', base: 50, growth: 1.8, max: 10, effect: n => `×${1 + n / 4}` },
  { id: 'luck', name: '운', base: 100, growth: 1.8, max: 10,
    effect: n => `황금 ${5 + 2 * n}% · 무지개 ${(5 + 3 * n) / 10}%` },
  { id: 'gold', name: '황금 배율', base: 150, growth: 1.8, max: 10,
    effect: n => `황금 ×${5 + n} · 무지개 ×${5 * (5 + n)}` },
  { id: 'combo', name: '콤보 최대치', base: 120, growth: 1.7, max: 8,
    effect: n => `${20 + 5 * n}콤보 (×${(1 + (20 + 5 * n) / 10).toFixed(1)})` },
  { id: 'shield', name: '오타 방어', base: 300, growth: 3, max: 3, effect: n => `${SHIELD_EVERY}단어마다 ${n}개` },
  { id: 'perfect', name: '완벽 보너스', base: 100, growth: 1.7, max: 10, effect: n => `+${10 * n}%` }
];
const SAVE_KEY = 'typing-incremental';
