// 폭닥 · 데모 데이터 — 미니앱(projects/couple-app/src-js)의 기본값과 1:1로 맞춘 값이에요.
// 데모 이미지는 이 저장소의 assets 폴더에서 원격(URL)으로 불러와요. (Expo Snack · Expo Go 모두 표시)
const ASSET_BASE = 'https://raw.githubusercontent.com/nene77nene77356-spec/test1/main/assets/';
export const remote = (file) => ({ uri: ASSET_BASE + file });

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
export const ASSET_URL = (file) => ASSET_BASE + file;

export const COUPLE = {
  partner: { name: '우주', avatar: IMG.avatarPartner },
  me: { name: '선영', avatar: IMG.avatarMe },
  title: '우주 🩷 선영',
  startDate: '2026-01-08',
  nextMeet: '2026-12-18',
  code: 'SEYEONG-1208',
};

export const TICKET = {
  dep: '서울', depT: '12:54', arr: '포항', arrT: '15:20',
  date: '2027-01-14', train: '무궁화', trainNo: '1207', seat: '-',
};
export const PARTNER_TICKET = {
  dep: '포항', depT: '19:38', arr: '평택지제', arrT: '22:05',
  date: '2027-01-15', train: 'KTX', trainNo: '028', seat: '-',
};
export const EMPTY_TICKET = {
  empty: true, dep: '미등록', depT: '--:--', arr: '미등록', arrT: '--:--',
  date: '2027-01-14', train: 'KTX', trainNo: '',
};

export const DEFAULT_MEMO = {
  text: '여보, 오늘도\n좋은 하루 보내구\n저녁에 보자!\n사랑해 ♡',
  doodle: '',
  displayMode: 'both',
};

export const DEFAULT_DDAY_DECO = '˚₊· ꒰ა 🥐 ໒꒱ ·₊˚';

export const SHARES = [
  { id: 's-link1', kind: 'link', title: '포항 스페이스워크', sub: '경북 포항시 북구 · 다녀옴', url: 'https://www.spacewalk.or.kr', ts: 2 },
  { id: 's-link2', kind: 'link', title: '평택 통복시장 닭강정', sub: '경기 평택시 · 가고 싶음', url: 'https://map.naver.com/p/search/%ED%8F%89%ED%83%9D%20%ED%86%B5%EB%B3%B5%EC%8B%9C%EC%9E%A5%20%EB%8B%AD%EA%B0%95%EC%A0%95', ts: 3 },
  { id: 's-memo1', kind: 'memo', title: '우주 메모', sub: '1월 포항 여행: 방한패딩, 핫팩 챙기기', ts: 4 },
  { id: 's-memo2', kind: 'memo', title: '선영 메모', sub: '포항 가면 꼭 먹을 것: 물회, 과메기', ts: 5 },
];

export const DEFAULT_EVENTS = {
  '2026-12-18': [{ id: 'e1', title: '다음 만남 💕' }],
  '2026-12-25': [{ id: 'e2', title: '크리스마스 🎄' }],
  '2027-01-08': [{ id: 'e3', title: '1주년 🎉' }],
  '2027-01-14': [{ id: 'e4', title: '포항 여행 출발 🚆' }],
  '2027-01-15': [{ id: 'e5', title: '포항 여행 2일차' }],
};

export const DEFAULT_PINS = [
  { id: 'p1', name: '포항 스페이스워크', region: '경상북도 포항시', cat: '명소', status: 'done' },
  { id: 'p2', name: '평택 통복시장', region: '경기도 평택시', cat: '맛집', status: 'done' },
  { id: 'p3', name: '성수동 카페', region: '서울특별시 성동구', cat: '카페', status: 'done' },
  { id: 'p4', name: '함덕해수욕장', region: '제주특별자치도 제주시', cat: '명소', status: 'done' },
  { id: 'p5', name: '강릉 바다', region: '강원특별자치도 강릉시', cat: '여행', status: 'want' },
  { id: 'p6', name: '대구 앞산 카페거리', region: '대구광역시 남구', cat: '카페', status: 'want' },
];

export const SECTION_VISITED = ['평택', '포항', '서울', '제주'];

export const QUESTIONS = [
  '서로의 하루 중 가장 좋았던 순간은 언제였나요?',
  '요즘 가장 함께 하고 싶은 일은 뭐예요?',
  '내가 해줬으면 하는 작은 부탁 하나는요?',
  '우리가 처음 만난 날 떠오르는 장면은요?',
  '오늘 하루 고마웠던 순간이 있었나요?',
];
export const Q_ANSWERS = [
  '오늘 점심에 먹은 김치찌개가 진짜 맛있었어 🍲 그리고 네가 보내준 사진도 좋았어!',
  '주말에 포항 바다 보고 따뜻한 차 마시면서 걷고 싶어 🌊',
  '퇴근할 때 “도착했어?” 한마디만 해줘 🩷',
  '네가 웃으면서 손 흔들어 주던 거! 그날 하늘 진짜 예뻤잖아 ☁️',
  '아침에 일어나서 보낸 “좋은 아침” 메시지 🌞',
];

export const DEFAULT_COUPONS = [
  { id: 'c1', title: '안마 30분 해주기', from: '우주', used: false, ts: 0 },
  { id: 'c2', title: '좋아하는 디저트 사주기', from: '우주', used: false, ts: 1 },
  { id: 'c3', title: '하루 종일 애교 부리기', from: '선영', used: false, ts: 2 },
];

export const DEFAULT_TASTES = [
  { id: 't1', who: '우주', type: 'taste', text: '아메리카노 연하게, 시럽 X ☕' },
  { id: 't2', who: '우주', type: 'taste', text: '복숭아 알레르기 🍑' },
  { id: 't3', who: '선영', type: 'taste', text: '매운 거 잘 먹어요 🌶️' },
  { id: 't4', who: '우주', type: 'gift', text: '생일 선물: 무선 이어폰 (2026)' },
  { id: 't5', who: '선영', type: 'gift', text: '기념일 선물: 핸드크림 세트 (2026)' },
];

export const RECORD_KORAIL = [
  { id: 'ktk1', who: 'me', train: '무궁화', trainNo: '1207', dep: '서울', depT: '12:54', arr: '포항', arrT: '15:20', date: '2027-01-14', seat: '5호차 7A' },
  { id: 'ktk2', who: 'partner', train: 'KTX', trainNo: '028', dep: '포항', depT: '19:38', arr: '평택지제', arrT: '22:05', date: '2027-01-15', seat: '3호차 4C' },
  { id: 'ktk3', who: 'me', train: 'KTX', trainNo: '305', dep: '용산', depT: '09:12', arr: '전주', arrT: '10:54', date: '2026-11-22', seat: '2호차 8B' },
];

export const RECORD_STAY = [
  { id: 'h1', who: 'me', name: '포항 바다 호텔', room: '오션뷰 더블룸', checkIn: '2027-01-14', checkOut: '2027-01-15', inTime: '15:00', outTime: '11:00' },
];

export const RECORD_POSTS = [
  { id: 'rp1', cat: 'korail', title: '1/14 포항행 KTX 예매', body: '평택 12:54 출발 → 대전 환승 → 포항 15:32 도착 (예매 완료)', date: '2027-01-14' },
  { id: 'rp2', cat: 'stay', title: '포항 1박 2일 숙소 후보', body: '바라보다풀빌라 201호 vs 해피투게더펜션 402호 (체크인 15:00)', date: '2027-01-14' },
  { id: 'rp3', cat: 'etc', title: '담다케이크 예약 확인', body: '경민 생일 레터링 케이크 픽업 시간 정하기', date: '2026-12-16' },
];

export const WEEKLY_REPORT = {
  words: [['영화', 14], ['포항', 11], ['맛집', 9], ['주말', 8], ['고양이', 6]],
  habits: '우주 “ㅋㅋㅋ” 23회 · 선영 “헐” 17회',
  affection: '“보고싶어” 12회 · 🩷 1위 · ❤️ 탭백 1위',
  highlight: '수요일 밤 11시에 가장 많이 대화했어요 · 최다 리액션: “오늘 영화 볼래?” ❤️',
};

export const ALBUM_DEFS = [
  { id: 'pohang', name: '포항 여행', base: 24, cover: IMG.albumPohang, tiles: ['album-pohang', 'album-food', 'album-daily'] },
  { id: 'daily', name: '일상', base: 108, cover: IMG.albumDaily, tiles: ['album-daily', 'album-food', 'album-pohang'] },
  { id: 'food', name: '데이트 맛집', base: 42, cover: IMG.albumFood, tiles: ['album-food', 'album-daily', 'album-pohang'] },
];
export const TILE_CAPTION = { 'album-pohang': '포항 바다', 'album-daily': '창가의 꽃', 'album-food': '파스타 맛집' };
export const TILE_IMG = { 'album-pohang': IMG.albumPohang, 'album-daily': IMG.albumDaily, 'album-food': IMG.albumFood };

export const CHATS = {
  wooju: {
    id: 'wooju', name: '우주', me: '선영', relation: '커플', defaultEmoji: '🩷',
    archive: [
      { id: 'i1', from: 'them', kind: 'photo', img: IMG.albumPohang, ts: -3 },
      { id: 'i2', from: 'me', kind: 'ticket', ticket: TICKET, ts: -2, read: true },
      { id: 'i3', from: 'them', kind: 'link', title: '포항 스페이스워크', url: 'https://www.spacewalk.or.kr', sub: '경북 포항시 북구', ts: -1 },
    ],
    initial: [
      { id: 'i4', from: 'me', kind: 'text', text: '오늘 영화 볼래?', ts: 3, read: true },
      { id: 'i5', from: 'me', kind: 'text', text: '오랜만에 보고 싶네', ts: 4, read: true },
      { id: 'i6', from: 'them', kind: 'text', text: '좋아! 뭐 볼지 골라보자', reaction: '❤️', replyTo: 'i4', ts: 5 },
      { id: 'i7', from: 'me', kind: 'text', text: '음: 고민되네', ts: 6, read: true },
      { id: 'i8', from: 'me', kind: 'text', text: '액션은 어때?', ts: 7, read: true },
      { id: 'i9', from: 'me', kind: 'text', text: '아니면 코미디?', ts: 8, read: true },
      { id: 'i10', from: 'me', kind: 'text', text: '너는 어떤 장르가 좋아?', ts: 9, read: false },
    ],
    replies: ['ㅋㅋㅋㅋ 좋아 🩷', '그니까!! 나도 그 생각 했어', '헐 진짜? 완전 좋다 😆', '오케이, 그거 다음 주말에 하자!', '나 지금 네 생각 중이었는데 ㅋㅋ', '좋아좋아 🫶 저녁에 얘기해!'],
  },
};

export const AUTO_REPLIES = CHATS.wooju.replies;

export const CHAT_PRESETS = {
  bubble: ['#5BB3FF', '#D7ECFF', '#FFD6E7', '#D9F2E6', '#E6DCFF', '#FFF0B3', '#FFC9B8', '#FFFFFF', '#111111', '#E5E5EA'],
  text: ['#000000', '#1C1C1E', '#FFFFFF', '#3A3A3C', '#0A84FF'],
  themBubble: ['#F2F2F7', '#FFFFFF', '#E5E5EA', '#FFE9F2', '#EAF4FF', '#EAF6EE', '#2C2C2E'],
  themText: ['#111111', '#000000', '#FFFFFF', '#3A3A3C'],
  bg: ['#FFFFFF', '#F5F6F8', '#FDF6EC', '#EEF4FA', '#F3EFFA', '#F0F5F1', '#FCEFF2', '#1C1C1E'],
  heart: ['#000000', '#FFFFFF', '#FF3B30', '#FF2D55', '#0A84FF', '#FF9F0A'],
};

export const DEFAULT_CHAT_STYLE = {
  bubble: '#5BB3FF',
  text: '#000000',
  themBubble: '#F2F2F7',
  themText: '#111111',
  bg: '#FFFFFF',
  bgPhoto: 'none', // none | custom
  bgPhotoMode: 'clear', // clear | blur
  bgBlur: 8,
  readHeart: '#000000',
  emoji: '🩷',
  autoReply: false,
};
