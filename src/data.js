// 폭닥 · 데모 데이터 (전부 가상의 예시 값이에요)
// 데모 이미지는 이 저장소의 assets 폴더에서 원격(URL)으로 불러와요.
// (Expo Snack · Expo Go 어디서든 사진이 그대로 보이도록 하기 위해서예요)
const ASSET_BASE = 'https://raw.githubusercontent.com/nene77nene77356-spec/test1/main/assets/';
const remote = (file) => ({ uri: ASSET_BASE + file });

export const IMG = {
  homeBg: remote('home-bg.jpg'),
  avatarMe: remote('avatar-me.jpg'),
  avatarPartner: remote('avatar-partner.jpg'),
  chatBg: remote('chat-bg-photo.jpg'),
  albumPohang: remote('album-pohang.jpg'),
  albumFood: remote('album-food.jpg'),
  albumDaily: remote('album-daily.jpg'),
  albumMission: remote('album-mission.jpg'),
};

export const COUPLE = {
  me: { name: '하루', avatar: IMG.avatarMe },
  partner: { name: '별', avatar: IMG.avatarPartner },
  startDate: '2026-01-08',
  nextMeet: '2026-12-24',
  code: 'POKDAK-7K2M',
};

export const TICKET = {
  train: '무궁화',
  trainNo: '1207',
  dep: '서울',
  depT: '12:54',
  arr: '포항',
  arrT: '15:20',
  date: '2027-01-14',
  car: '3호차 12A · 12B',
};

export const DEFAULT_MEMO = '이번 주 토요일은\n바다 보러 가기 🌊';

export const INITIAL_MESSAGES = [
  { id: 'm1', from: 'them', kind: 'text', text: '오늘 퇴근 몇 시에 끝나?' },
  { id: 'm2', from: 'me', kind: 'text', text: '6시 반! 바로 갈 수 있어', read: true },
  { id: 'm3', from: 'them', kind: 'text', text: '그럼 저녁 먹고 산책하자 🍂' },
  { id: 'm4', from: 'me', kind: 'text', text: '좋아 ㅎㅎ 국물 있는 거 어때?', read: true },
  { id: 'm5', from: 'them', kind: 'text', text: '콜! 새로 생긴 칼국수집 가보자', reaction: '❤️' },
  { id: 'm6', from: 'them', kind: 'text', text: '7시에 거기서 보자 🩷' },
  { id: 'm7', from: 'me', kind: 'text', text: '오케이! 나 지금 출발 준비 중', read: true },
  { id: 'm8', from: 'me', kind: 'text', text: '조금 늦을 수도 있어 😭', read: false },
];

export const INITIAL_ARCHIVE = {
  photos: [{ id: 'ap1', src: 'albumPohang', caption: '포항 바다' }],
  links: [{ id: 'al1', title: '포항 스페이스워크', url: 'https://www.spacewalk.or.kr' }],
  tickets: [TICKET],
};

export const AUTO_REPLIES = [
  'ㅋㅋㅋㅋ 좋아 🩷',
  '그니까!! 나도 그 생각 했어',
  '헐 진짜? 완전 좋다 😆',
  '오케이, 그거 주말에 하자!',
  '나 지금 네 생각 중이었는데 ㅋㅋ',
  '좋아좋아 🫶 이따 얘기해!',
];

export const SHARE_ITEMS = [
  {
    id: 's1', kind: 'ticket', title: '서울 → 포항 · 무궁화 1207호',
    sub: '2027.01.14 (목) 12:54 ~ 15:20', tag: '다가와요',
  },
  {
    id: 's2', kind: 'memo', title: '겨울 여행 준비물',
    body: '충전기\n보조배터리\n카메라\n목도리\n여분 양말',
    checklist: ['충전기', '보조배터리', '카메라', '목도리', '여분 양말'],
    checked: [true, true, false, false, false],
  },
  {
    id: 's3', kind: 'link', title: '포항 스페이스워크',
    url: 'https://www.spacewalk.or.kr', sub: '경북 포항시 북구 환호공원',
  },
  {
    id: 's4', kind: 'memo', title: '둘만의 규칙',
    body: '화날 땐 30분 쉬었다 말하기\n매주 금요일은 영화 보는 날 🎬',
  },
  {
    id: 's5', kind: 'ticket', title: '용산 → 전주 · KTX 305호',
    sub: '2026.11.22 (일) 09:12 ~ 10:54', tag: '다녀옴',
  },
];

export const REGIONS = [
  { id: 'seoul', name: '서울', labelAt: [72, 68], pts: '60,58 82,55 87,73 63,78' },
  { id: 'gyeonggi', name: '경기', labelAt: [52, 100], pts: '36,50 70,34 104,26 100,58 112,90 96,112 62,118 34,96 24,70' },
  { id: 'gangwon', name: '강원', labelAt: [146, 60], pts: '104,26 150,14 184,34 190,70 170,98 136,104 112,90 100,58' },
  { id: 'chungbuk', name: '충북', labelAt: [116, 124], pts: '112,90 136,104 138,140 112,150 96,112' },
  { id: 'chungnam', name: '충남', labelAt: [62, 130], pts: '24,70 34,96 62,118 96,112 112,150 84,162 46,146 20,112 16,86' },
  { id: 'gyeongbuk', name: '경북', labelAt: [150, 142], pts: '136,104 170,98 190,128 182,178 150,192 120,174 112,150 138,140' },
  { id: 'jeonbuk', name: '전북', labelAt: [78, 170], pts: '46,146 84,162 112,150 120,174 92,190 54,182 36,160' },
  { id: 'jeonnam', name: '전남', labelAt: [66, 206], pts: '36,160 54,182 92,190 120,174 118,206 84,232 44,224 20,196 22,172' },
  { id: 'gyeongnam', name: '경남', labelAt: [148, 208], pts: '120,174 150,192 182,178 172,222 136,238 118,206' },
  { id: 'jeju', name: '제주', labelAt: [84, 262], pts: '60,262 a24,10 0 1,0 48,0 a24,10 0 1,0 -48,0' },
];

export const DEFAULT_VISITED = { seoul: true, gyeonggi: true, gangwon: true, gyeongbuk: true, jeju: true };

export const PINS = [
  { id: 'p1', name: '스페이스워크', region: '경북 포항시 북구', status: 'planned', date: '2027.01.15' },
  { id: 'p2', name: '성수 베이커리 카페', region: '서울 성동구', status: 'done', date: '2026.11.08' },
  { id: 'p3', name: '강릉 바다 카페', region: '강원 강릉시', status: 'want', date: '' },
  { id: 'p4', name: '애월 해안 산책', region: '제주 제주시', status: 'done', date: '2026.08.23' },
];

export const PIN_LABEL = { want: '가고 싶음', planned: '갈 예정', done: '다녀옴' };

export const CAL_EVENTS = {
  '2026-12-17': [{ label: '데이트 🍜' }],
  '2026-12-24': [{ label: '만나는 날' }],
  '2026-12-25': [{ label: '크리스마스 🎄' }],
  '2026-12-31': [{ label: '카운트다운' }],
  '2027-01-08': [{ label: '1주년 ❤️' }],
  '2027-01-14': [{ label: '포항 여행' }],
  '2027-01-15': [{ label: '스페이스워크' }],
};

export const MOODS = [
  { id: 'love', emoji: '🥰', label: '설렘' },
  { id: 'happy', emoji: '😊', label: '좋음' },
  { id: 'calm', emoji: '😌', label: '평온' },
  { id: 'tired', emoji: '😴', label: '피곤' },
  { id: 'soso', emoji: '😐', label: '그냥' },
  { id: 'sad', emoji: '😢', label: '울적' },
];

export const DEFAULT_MOODS = {
  '2026-12-01': '😊', '2026-12-02': '🥰', '2026-12-03': '😌', '2026-12-05': '😊',
  '2026-12-08': '😴', '2026-12-10': '🥰', '2026-12-12': '😊', '2026-12-14': '😐',
  '2026-12-15': '😌', '2026-12-16': '🥰', '2026-12-17': '🥰',
};

export const QUESTIONS = [
  { q: '둘이 꼭 해보고 싶은 겨울 데이트는?', mine: '온천 + 군밤 🍠', partner: '바다 보면서 따뜻한 라떼' },
];

export const COUPONS = [
  { id: 'c1', title: '저녁 산책할 때 손 꼭 잡기', from: '하루 → 별', used: false },
  { id: 'c2', title: '주말 아침 커피 만들어 주기', from: '별 → 하루', used: false },
  { id: 'c3', title: '가고 싶은 카페 같이 가기', from: '하루 → 별', used: true },
];

export const RECORD_KORAIL = [
  { id: 'k1', who: 'me', train: '무궁화 1207호', dep: '서울', depT: '12:54', arr: '포항', arrT: '15:20', date: '2027-01-14', upcoming: true },
  { id: 'k2', who: 'partner', train: 'KTX 305호', dep: '용산', depT: '09:12', arr: '전주', arrT: '10:54', date: '2026-11-22', upcoming: false },
];

export const RECORD_STAY = [
  { id: 'h1', who: 'me', name: '포항 바다 호텔', room: '오션뷰 더블룸', checkIn: '2027-01-14 15:00', checkOut: '2027-01-15 11:00', nights: 1 },
];

export const RECORD_ETC = [
  { id: 'e1', who: 'partner', title: '스페이스워크 입장권 2매', where: '포항 환호공원', when: '2027-01-15 11:00', memo: '현장 교환 · 2인' },
];

const PHOTO_POOL = ['albumPohang', 'albumFood', 'albumDaily', 'albumMission'];
const CAPTIONS = {
  albumPohang: '포항 바다', albumFood: '파스타 맛집', albumDaily: '창가의 꽃', albumMission: '오늘의 합체 사진',
};

function makePhotos(prefix, n, startMonth) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const key = PHOTO_POOL[(i + prefix.length) % PHOTO_POOL.length];
    out.push({
      id: `${prefix}${i + 1}`,
      src: IMG[key],
      caption: CAPTIONS[key],
      date: `2026.${String(startMonth).padStart(2, '0')}.${String((i % 27) + 1).padStart(2, '0')}`,
    });
  }
  return out;
}

export const ALBUMS = [
  { id: 'pohang', name: '포항 여행', sub: '2026.11.21 - 11.22', cover: IMG.albumPohang, photos: makePhotos('pohang', 12, 11) },
  { id: 'daily', name: '일상', sub: '매일의 우리', cover: IMG.albumDaily, photos: makePhotos('daily', 9, 10) },
  { id: 'food', name: '데이트 맛집', sub: '맛있는 순간들', cover: IMG.albumFood, photos: makePhotos('food', 8, 9) },
];

export const CHAT_STYLE_PRESETS = {
  bubble: ['#5BB3FF', '#D7ECFF', '#FFD6E7', '#D9F2E6', '#E6DCFF', '#FFF0B3', '#FFC9B8', '#FFFFFF', '#111111', '#E5E5EA'],
  bubbleText: ['#000000', '#1C1C1E', '#FFFFFF', '#3A3A3C', '#0A84FF'],
  themBubble: ['#F2F2F7', '#FFFFFF', '#E5E5EA', '#FFE9F2', '#EAF4FF', '#EAF6EE', '#2C2C2E'],
  themText: ['#111111', '#000000', '#FFFFFF', '#3A3A3C'],
  bg: ['#FFFFFF', '#FAFAFA', '#F2F2F7', '#FFF8F0', '#F4F8FF', '#111111', '#1C1C1E'],
  heart: ['#000000', '#FFFFFF', '#FF3B30', '#FF2D55', '#0A84FF', '#FF9F0A'],
  emojis: ['🩷', '💗', '🖤', '🤍', '💫', '🐷', '🍀'],
};

export const DEFAULT_CHAT_STYLE = {
  bubble: '#5BB3FF',
  bubbleText: '#000000',
  themBubble: '#F2F2F7',
  themText: '#111111',
  bg: '#FFFFFF',
  bgPhoto: false,
  heart: '#000000',
  emoji: '🩷',
  autoReply: false,
  autoRead: false,
};
