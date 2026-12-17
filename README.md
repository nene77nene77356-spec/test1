# 폭닥 (Pokdak) — Expo Go 프로토타입

커플 앱 「폭닥」을 **Expo Go**에서 바로 만져 볼 수 있게 만든 React Native 프로토타입이에요.
Apple Developer 계정 없이, 무료 **Expo Go** 앱(iPhone App Store)이나 **Expo Snack** 웹 미리보기로 볼 수 있어요.

> 화면에 나오는 이름(하루 · 별), 날짜, 사진, 대화, 기차표는 전부 **가상의 데모 데이터**예요.
> 실제 개인정보·계정·서버는 포함되어 있지 않아요.

## 이 프로토타입에 들어 있는 것

- **온보딩 / 인증 UI**: Apple · 카카오 · 이메일 로그인 화면 → 커플 초대 코드 연결 화면
  - 「데모 데이터로 미리보기」 토글: 켜면 예시 데이터가 채워진 화면, 끄면 빈 시작 화면
  - 「미리보기 바로 들어가기」 버튼으로 바로 둘러보기
- **블랙 & 화이트 iOS 리퀴드 글래스** 디자인 + **화이트 / 다크 / 시스템** 테마
- **하단 5탭** (채팅이 가운데 3번 고정)
  1. **홈** — 커플 아바타 2개, D-day 카운터, 코레일 기차표 위젯 · 메모(낙서) 위젯, 위젯 켜고 끄기
  2. **우리 공간** — 공유(기차·링크·메모 체크리스트) / 지도(대한민국 지역 색칠 · 데이트 핀 · 룰렛) / 달력(일정 · 감정 날씨 · 기념일) / 기록(기차 · 숙소 · 기타 예매)
  3. **채팅** — iOS 메시지 스타일 말풍선, 보낸 메시지의 **읽지 않음 하트**(읽으면 사라짐), **탭백 리액션**(말풍선 길게 누르기), **채팅방 꾸미기 서랍**(말풍선·글씨·배경·하트 색, 배경 사진, 가운데 이모지, 자동 답장/읽음 미리보기 도구)
  4. **사진첩** — 앨범 그리드 → 사진 그리드 → 전체 화면 사진 뷰어(좋아요 포함)
  5. **마이** — 테마 전환, 기념일, 홈 위젯, 알림, 차단·신고 안내, 앱 잠금, 로그아웃, 계정 삭제

## Expo Go에서 열기

1. iPhone App Store에서 **Expo Go** 앱을 설치해요.
2. Expo Snack으로 이 저장소를 불러온 뒤 QR 코드를 Expo Go로 스캔하거나, 터미널에서 실행해요:

```bash
npm install
npx expo start
```

## 폴더 구조

```
App.js                  진입점 (SafeAreaProvider · AppProvider · 온보딩/메인 전환)
index.js                registerRootComponent
app.json                Expo 설정 (이름: 폭닥, slug: pokdak)
src/
  theme.js              라이트/다크 팔레트 (블랙 & 화이트 리퀴드 글래스)
  utils.js              날짜 · D-day · 색상 도우미
  data.js               가상 데모 데이터 (커플 · 채팅 · 앨범 · 기록 · 지도 · 달력)
  store.js              전역 상태 (테마 · 채팅 스타일 · 메시지 · 위젯 · 공간 · 사진첩)
  ui.js                글래스 카드 · 세그먼트 · 바텀 시트 · 스와치 · 스위치 · 토스트
  MainTabs.js           하단 5탭 + 플로팅 글래스 탭바
  screens/
    Onboarding.js      로그인 / 회원가입 / 초대 코드 / 미리보기 토글
    Home.js            홈 (아바타 · D-day · 기차표 · 메모 위젯)
    Space.js           우리 공간 (공유 · 지도 · 달력 · 기록)
    Chat.js            채팅 (읽음 하트 · 탭백 · 꾸미기 서랍)
    Album.js           사진첩 (앨범 · 뷰어)
    My.js              마이 (테마 · 기념일 · 위젯 · 계정 · 안전)
assets/                 데모용 이미지 (가상의 예시 사진 · 아바타 · 앱 아이콘)
                        · src/data.js에서 이 저장소의 raw URL로 불러와요 (Snack에서도 사진이 보이도록)
```

## 사용한 패키지 (모두 Expo Go 지원)

`expo` · `expo-status-bar` · `expo-blur` · `expo-linear-gradient` · `expo-haptics` ·
`@expo/vector-icons` · `react-native-safe-area-context` ·
`react-native-web` / `react-dom` (Snack 웹 미리보기용)

커스텀 네이티브 모듈은 쓰지 않았어요.
