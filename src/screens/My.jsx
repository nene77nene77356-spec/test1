import React, { useMemo, useState } from 'react';
import {
  View, Text, ScrollView, Image, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme, upcomingMilestones, allMilestones } from '../store';
import { Glass, Press, Seg, Sheet, Toggle, Btn, Field, Card, SettingRow } from '../ui';
import { todayStr, diffDays, fmtKo, ddayLabel } from '../utils';

const THEMES = [
  { key: 'light', label: '화이트' },
  { key: 'dark', label: '다크' },
  { key: 'system', label: '시스템' },
];

export default function MyScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const {
    theme, setTheme, demo, setDemo, connectCouple, couple, widgets, toggleWidget,
    toast, logout, notif, setNotif, locked, setLocked, ticket,
  } = app;

  const [sheet, setSheet] = useState(null); // anniv | widget | invite | notif | block | report | logout | delete
  const [codeInput, setCodeInput] = useState('');

  const dplus = diffDays(todayStr(), couple.startDate) + 1;
  const upcoming = useMemo(() => upcomingMilestones(couple.startDate, 3), [couple.startDate]);
  const milestones = useMemo(() => allMilestones(couple.startDate), [couple.startDate]);

  const connectByCode = () => {
    if (codeInput.trim().length < 6) { toast('초대 코드는 6자 이상이에요'); return; }
    connectCouple();
    setCodeInput('');
    setSheet(null);
    toast('커플을 연결했어요');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 14, paddingBottom: insets.bottom + 116 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ fontSize: 28, fontWeight: '900', letterSpacing: -1.1, color: c.ink, marginLeft: 2 }}>마이</Text>
          <Seg options={THEMES} value={theme} onChange={setTheme} size="sm" style={{ width: 174 }} />
        </View>

        {/* 프로필 */}
        <Card style={{ borderRadius: 26 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={couple.me.avatar} style={s.meAv} />
            <View style={{ flex: 1, marginLeft: 14, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: c.ink, letterSpacing: -0.6 }}>{couple.me.name}</Text>
                <View style={{ marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9, backgroundColor: c.chip }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '800', color: c.ink }}>{demo ? '커플 연결됨' : '연결 전'}</Text>
                </View>
              </View>
              <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 3 }}>
                {demo ? `${couple.partner.name}와 함께한 지 ${dplus}일째 · 다음 만남 ${ddayLabel(couple.nextMeet)}` : '아직 커플이 연결되지 않았어요'}
              </Text>
            </View>
            {!demo ? (
              <Btn label="연결" small onPress={() => setSheet('invite')} />
            ) : null}
          </View>
          {demo ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.line }}>
              <Ionicons name="sparkles-outline" size={16} color={c.muted} />
              <Text style={{ fontSize: 12.5, color: c.muted2, marginLeft: 6, flex: 1 }}>
                다음 기념일 {upcoming[0] ? `${upcoming[0].label} · ${ddayLabel(upcoming[0].date)}` : '—'}
              </Text>
              <Press onPress={() => setSheet('anniv')} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: c.chip }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: c.ink }}>보기</Text>
              </Press>
            </View>
          ) : null}
        </Card>

        {/* 미리보기 */}
        <Text style={s.section}>미리보기</Text>
        <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
          <SettingRow
            icon="flask-outline"
            label="데모 데이터로 보기"
            sub="켜면 예시 데이터가 채워진 화면, 끄면 빈 시작 화면"
            right={<Toggle value={demo} onValueChange={(v) => { setDemo(v); toast(v ? '데모 데이터를 켰어요' : '빈 화면으로 바꿨어요'); }} />}
          />
          <SettingRow
            icon="key-outline"
            label="초대 코드"
            sub="1회용 · 24시간 유효"
            onPress={() => setSheet('invite')}
            last
          />
        </Card>

        {/* 우리 */}
        <Text style={s.section}>우리</Text>
        <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
          <SettingRow
            icon="calendar-outline"
            label="기념일"
            sub={upcoming[0] ? `다음은 ${upcoming[0].label} · ${fmtKo(upcoming[0].date)}` : '100일 · 1주년 자동 계산'}
            onPress={() => setSheet('anniv')}
          />
          <SettingRow
            icon="apps-outline"
            label="홈 위젯"
            sub={`기차표 ${widgets.ticket ? 'ON' : 'OFF'} · 메모 ${widgets.memo ? 'ON' : 'OFF'}`}
            onPress={() => setSheet('widget')}
          />
          <SettingRow
            icon="train-outline"
            label="다음 기차"
            sub={demo ? `${ticket.dep} → ${ticket.arr} · ${ticket.depT}` : '등록된 기차표가 없어요'}
            last
          />
        </Card>

        {/* 계정 · 안전 */}
        <Text style={s.section}>계정 · 안전</Text>
        <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
          <SettingRow
            icon="lock-closed-outline"
            label="앱 잠금 (Face ID)"
            sub="알림 미리보기 숨김"
            right={<Toggle value={locked} onValueChange={(v) => { setLocked(v); toast(v ? '앱 잠금을 켰어요 (데모)' : '앱 잠금을 껐어요'); }} />}
          />
          <SettingRow icon="notifications-outline" label="알림 설정" onPress={() => setSheet('notif')} />
          <SettingRow icon="ban-outline" label="차단 목록" onPress={() => setSheet('block')} />
          <SettingRow icon="alert-circle-outline" label="신고 · 차단 안내" onPress={() => setSheet('report')} />
          <SettingRow icon="log-out-outline" label="로그아웃" onPress={() => setSheet('logout')} />
          <SettingRow icon="trash-outline" label="계정 삭제" onPress={() => setSheet('delete')} last />
        </Card>

        <Text style={{ textAlign: 'center', fontSize: 11.5, color: c.muted, marginTop: 18, lineHeight: 18 }}>
          폭닥 1.0.0 · Expo Go 프로토타입{'\n'}화면의 모든 이름·날짜·사진은 가상의 데모 데이터예요
        </Text>
      </ScrollView>

      {/* 기념일 */}
      <Sheet visible={sheet === 'anniv'} onClose={() => setSheet(null)} title="우리의 기념일">
        <Text style={{ fontSize: 12.5, color: c.muted2, marginBottom: 6 }}>
          시작일 {fmtKo(couple.startDate)} · {demo ? `${dplus}일째` : '연결 전'}
        </Text>
        {milestones.map((m) => {
          const past = m.d < 0;
          return (
            <View key={m.label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line, opacity: past ? 0.45 : 1 }}>
              <View>
                <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink }}>{m.label}</Text>
                <Text style={{ fontSize: 12, color: c.muted2, marginTop: 1 }}>{fmtKo(m.date)}</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: '800', color: c.ink }}>{past ? '지남' : m.d === 0 ? '오늘!' : `D-${m.d}`}</Text>
            </View>
          );
        })}
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 14 }} />
      </Sheet>

      {/* 홈 위젯 */}
      <Sheet visible={sheet === 'widget'} onClose={() => setSheet(null)} title="홈 위젯">
        <SettingRow icon="train-outline" label="코레일 기차표" sub="다음 기차 D-day와 시간" right={<Toggle value={widgets.ticket} onValueChange={() => toggleWidget('ticket')} />} />
        <SettingRow icon="create-outline" label="메모 · 낙서" sub="둘만의 짧은 메모" right={<Toggle value={widgets.memo} onValueChange={() => toggleWidget('memo')} />} last />
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 14 }} />
      </Sheet>

      {/* 초대 코드 */}
      <Sheet visible={sheet === 'invite'} onClose={() => setSheet(null)} title="커플 연결">
        <Card style={{ borderRadius: 20 }}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2 }}>내 초대 코드</Text>
          <Text style={{ fontSize: 24, fontWeight: '900', letterSpacing: 1.5, color: c.ink, marginTop: 6 }}>{couple.code}</Text>
          <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 4 }}>1회용 · 24시간 유효</Text>
        </Card>
        <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, marginTop: 14, marginBottom: 6, marginLeft: 4 }}>받은 초대 코드</Text>
        <Field value={codeInput} onChangeText={setCodeInput} placeholder="예) POKDAK-4X9Q" autoCapitalize="characters" autoCorrect={false} />
        <Btn label="연결하기" onPress={connectByCode} style={{ marginTop: 12 }} />
      </Sheet>

      {/* 알림 설정 */}
      <Sheet visible={sheet === 'notif'} onClose={() => setSheet(null)} title="알림 설정">
        <SettingRow icon="train-outline" label="기차 D-1 알림" right={<Toggle value={notif.train} onValueChange={(v) => setNotif((n) => ({ ...n, train: v }))} />} />
        <SettingRow icon="heart-outline" label="기념일 · 100일 알림" right={<Toggle value={notif.anniv} onValueChange={(v) => setNotif((n) => ({ ...n, anniv: v }))} />} />
        <SettingRow icon="chatbubble-outline" label="채팅 알림" right={<Toggle value={notif.chat} onValueChange={(v) => setNotif((n) => ({ ...n, chat: v }))} />} last />
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 14 }} />
      </Sheet>

      {/* 차단 목록 */}
      <Sheet visible={sheet === 'block'} onClose={() => setSheet(null)} title="차단 목록">
        <Text style={{ fontSize: 14, color: c.muted2, lineHeight: 21, paddingVertical: 10 }}>차단한 사용자가 없어요.</Text>
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 8 }} />
      </Sheet>

      {/* 신고 안내 */}
      <Sheet visible={sheet === 'report'} onClose={() => setSheet(null)} title="신고 · 차단 안내">
        <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink }}>신고</Text>
        <Text style={{ fontSize: 13, color: c.muted2, lineHeight: 20, marginTop: 4 }}>
          대화·사진·프로필을 운영팀에 신고하면 검토 후 24시간 이내 조치돼요. 상대에게는 신고 사실이 알려지지 않아요.
        </Text>
        <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink, marginTop: 14 }}>차단</Text>
        <Text style={{ fontSize: 13, color: c.muted2, lineHeight: 20, marginTop: 4 }}>
          차단하면 상대의 메시지·프로필이 즉시 숨겨지고 서로 새 메시지를 보낼 수 없어요.
        </Text>
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 16 }} />
      </Sheet>

      {/* 로그아웃 */}
      <Sheet visible={sheet === 'logout'} onClose={() => setSheet(null)} title="로그아웃할까요?">
        <Text style={{ fontSize: 13.5, color: c.muted2, lineHeight: 20 }}>다시 들어오면 온보딩(로그인 · 초대 코드) 화면부터 시작해요.</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          <Btn label="취소" kind="ghost" onPress={() => setSheet(null)} style={{ flex: 1 }} />
          <Btn label="로그아웃" onPress={() => { setSheet(null); logout(); }} style={{ flex: 1 }} />
        </View>
      </Sheet>

      {/* 계정 삭제 */}
      <Sheet visible={sheet === 'delete'} onClose={() => setSheet(null)} title="계정을 삭제할까요?">
        <Text style={{ fontSize: 13.5, color: c.muted2, lineHeight: 20 }}>
          실제 앱에서는 사진 내보내기, 대화 보관, 커플 해제 선택 후 계정이 영구 삭제돼요.{'\n'}이 데모에서는 아무것도 삭제되지 않아요.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          <Btn label="취소" kind="ghost" onPress={() => setSheet(null)} style={{ flex: 1 }} />
          <Btn label="삭제" onPress={() => { setSheet(null); toast('데모에서는 삭제되지 않아요'); }} style={{ flex: 1 }} />
        </View>
      </Sheet>
    </View>
  );
}

const s = StyleSheet.create({
  meAv: { width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)' },
  section: { fontSize: 13, fontWeight: '800', color: 'rgba(128,128,128,0.95)', marginTop: 18, marginBottom: 6, marginLeft: 6, letterSpacing: -0.2 },
});
