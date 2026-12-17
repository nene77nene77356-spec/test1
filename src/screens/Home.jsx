import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Image, Pressable, TextInput, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme, allMilestones, upcomingMilestones } from '../store';
import { Glass, Press, Sheet, Toggle, Btn, Field } from '../ui';
import { IMG } from '../data';
import { todayStr, diffDays, fmtKo, fmtShort, weekday, ddayLabel } from '../utils';

export default function HomeScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { demo, couple, ticket, widgets, toggleWidget, memo, setMemo, toast } = app;

  const [sheet, setSheet] = useState(null); // widgets | memo | dday | profileP | profileMe
  const [memoDraft, setMemoDraft] = useState(memo);

  const dplus = diffDays(todayStr(), couple.startDate) + 1;
  const nextMeet = ddayLabel(couple.nextMeet);
  const upcoming = useMemo(() => upcomingMilestones(couple.startDate, 3), [couple.startDate]);
  const milestones = useMemo(() => allMilestones(couple.startDate), [couple.startDate]);

  const showTicket = widgets.ticket;
  const showMemo = widgets.memo;
  const count = (showTicket ? 1 : 0) + (showMemo ? 1 : 0);

  const openMemo = () => {
    setMemoDraft(memo);
    setSheet('memo');
  };
  const saveMemo = () => {
    setMemo(memoDraft.trim());
    setSheet(null);
    toast('메모를 저장했어요');
  };

  const ink = demo ? '#FFFFFF' : c.ink;

  return (
    <View style={{ flex: 1, backgroundColor: demo ? '#B6D2EA' : c.bg }}>
      {/* 배경 */}
      {demo ? (
        <Image source={IMG.homeBg} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <LinearGradient
          colors={c.scheme === 'dark' ? ['#101012', '#1D1D22'] : ['#F7F8FA', '#DDE1E8']}
          style={StyleSheet.absoluteFill}
        />
      )}
      {!demo ? (
        <View style={{ position: 'absolute', top: '24%', left: 0, right: 0, alignItems: 'center' }}>
          <Ionicons name="heart" size={220} color={c.scheme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
        </View>
      ) : (
        <LinearGradient
          colors={['rgba(0,0,0,0.34)', 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0)']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 150 }}
          pointerEvents="none"
        />
      )}

      {/* 길게 눌러 위젯 설정 */}
      <Pressable style={StyleSheet.absoluteFill} onLongPress={() => setSheet('widgets')} delayLongPress={450} />

      {/* 상단: 프로필 두 개 + D-day */}
      <View style={{ position: 'absolute', top: insets.top + 12, left: 14, right: 14, alignItems: 'center', zIndex: 5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 30 }}>
          <Press onPress={() => setSheet('profileP')} style={s.avatarWrap}>
            {demo ? (
              <Image source={couple.partner.avatar} style={s.avatar} />
            ) : (
              <View style={[s.avatar, { backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: c.muted }}>?</Text>
              </View>
            )}
          </Press>

          <Press onPress={() => setSheet('dday')} style={{ alignItems: 'center', marginTop: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={[s.ddNum, { color: ink, textShadowColor: demo ? 'rgba(0,0,0,0.45)' : 'transparent' }]}>
                {demo ? dplus : 0}일째
              </Text>
            </View>
            <View style={[s.ddChip, { backgroundColor: demo ? 'rgba(255,255,255,0.24)' : c.chip, borderColor: demo ? 'rgba(255,255,255,0.45)' : c.line }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: ink, letterSpacing: -0.2 }}>
                다음 만남 {demo ? nextMeet : '—'}
              </Text>
            </View>
          </Press>

          <Press onPress={() => setSheet('profileMe')} style={s.avatarWrap}>
            {demo ? (
              <Image source={couple.me.avatar} style={s.avatar} />
            ) : (
              <View style={[s.avatar, { backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons name="person" size={24} color={c.muted} />
              </View>
            )}
          </Press>
        </View>
      </View>

      {/* 우측 위젯 설정 버튼 */}
      <Press
        onPress={() => setSheet('widgets')}
        style={{
          position: 'absolute', top: insets.top + 12, right: 14, width: 38, height: 38, borderRadius: 19,
          backgroundColor: demo ? 'rgba(255,255,255,0.25)' : c.chip, alignItems: 'center', justifyContent: 'center', zIndex: 6,
        }}
      >
        <Ionicons name="options-outline" size={19} color={ink} />
      </Press>

      {/* 하단 위젯: 기차표 + 메모 */}
      {count > 0 ? (
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 88, flexDirection: 'row', gap: 10, zIndex: 5 }}>
          {showTicket ? (
            <Press
              onPress={() => setSheet('ticket')}
              style={[s.widget, count === 1 ? s.widgetWide : null]}
            >
              {demo ? (
                <>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={s.korail}>KORAIL</Text>
                    <Text style={s.widgetMeta}>{ticket.train}</Text>
                  </View>
                  <View style={{ flex: 1, justifyContent: 'center' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[s.route, count === 1 ? { fontSize: 18 } : null]}>{ticket.dep}</Text>
                      <Ionicons name="arrow-forward" size={14} color="rgba(0,0,0,0.55)" />
                      <Text style={[s.route, count === 1 ? { fontSize: 18 } : null]}>{ticket.arr}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                      <Text style={[s.time, count === 1 ? { fontSize: 28 } : null]}>{ticket.depT}</Text>
                      <Text style={[s.time, count === 1 ? { fontSize: 28 } : null]}>{ticket.arrT}</Text>
                    </View>
                  </View>
                  <View style={s.widgetFoot}>
                    <Text style={s.widgetMeta}>{fmtShort(ticket.date)} ({weekday(ticket.date)})</Text>
                    <Text style={s.widgetMeta}>{ticket.trainNo}호</Text>
                  </View>
                </>
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="train-outline" size={26} color="rgba(0,0,0,0.45)" />
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#000', marginTop: 8, textAlign: 'center' }}>다음 기차를 등록해요</Text>
                  <Text style={{ fontSize: 11, color: 'rgba(0,0,0,0.5)', marginTop: 2, textAlign: 'center' }}>코레일 예매표를 붙여 보세요</Text>
                </View>
              )}
            </Press>
          ) : null}

          {showMemo ? (
            <Press onPress={openMemo} style={[s.widget, count === 1 ? s.widgetWide : null]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[s.widgetMeta, { fontSize: 11 }]}>낙서</Text>
                <Ionicons name="pencil" size={13} color="rgba(0,0,0,0.4)" />
              </View>
              <Text style={[s.memoText, { fontSize: count === 1 ? 17 : 14 }]} numberOfLines={count === 1 ? 3 : 5}>
                {demo && memo ? memo : '낙서를 남겨 보세요 ✎'}
              </Text>
              <Ionicons name="heart-outline" size={count === 1 ? 26 : 22} color="rgba(0,0,0,0.15)" style={{ position: 'absolute', right: 14, bottom: 10 }} />
            </Press>
          ) : null}
        </View>
      ) : (
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 88, alignItems: 'center' }}>
          <Press onPress={() => setSheet('widgets')} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: demo ? 'rgba(255,255,255,0.28)' : c.chip }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: ink }}>위젯이 모두 숨겨져 있어요 · 눌러서 다시 켜기</Text>
          </Press>
        </View>
      )}

      {/* ---------- 시트: 위젯 설정 ---------- */}
      <Sheet visible={sheet === 'widgets'} onClose={() => setSheet(null)} title="홈 위젯 설정">
        <View style={{ borderRadius: 20, overflow: 'hidden' }}>
          <WidgetRow label="코레일 기차표" sub="다음 기차 D-day와 시간을 보여줘요" value={widgets.ticket} onChange={() => toggleWidget('ticket')} />
          <WidgetRow label="메모 · 낙서" sub="둘만의 짧은 메모를 홈에 띄워요" value={widgets.memo} onChange={() => toggleWidget('memo')} last />
        </View>
        <Text style={{ fontSize: 12, color: c.muted2, marginTop: 12, lineHeight: 18, paddingHorizontal: 4 }}>
          위젯을 모두 끄면 배경 사진만 깔끔하게 보여요. 홈 배경을 길게 눌러도 이 설정이 열려요.
        </Text>
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 14 }} />
      </Sheet>

      {/* ---------- 시트: 기차표 ---------- */}
      <Sheet visible={sheet === 'ticket'} onClose={() => setSheet(null)} title="다음 기차">
        {demo ? (
          <View>
            <View style={s.ticketCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={s.korail}>KORAIL</Text>
                <Text style={{ fontSize: 12, fontWeight: '800', color: 'rgba(0,0,0,0.6)' }}>{ticket.train} {ticket.trainNo}호</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 14 }}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 25, fontWeight: '900', color: '#000' }}>{ticket.dep}</Text>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: '#000', marginTop: 2 }}>{ticket.depT}</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'center', marginHorizontal: 12 }}>
                  <View style={{ width: '100%', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.25)' }} />
                  <Ionicons name="train-outline" size={18} color="rgba(0,0,0,0.45)" style={{ marginTop: 4 }} />
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 25, fontWeight: '900', color: '#000' }}>{ticket.arr}</Text>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: '#000', marginTop: 2 }}>{ticket.arrT}</Text>
                </View>
              </View>
              <View style={{ borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.12)', marginTop: 14, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#3A3A3C' }}>{fmtKo(ticket.date)}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#3A3A3C' }}>{ticket.car}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 12, lineHeight: 19 }}>
              D-{diffDays(ticket.date, todayStr())} · 출발 하루 전에 알림을 보내 드려요. 예매 정보는 데모 데이터예요.
            </Text>
          </View>
        ) : (
          <Text style={{ fontSize: 14, color: c.muted2, lineHeight: 21 }}>아직 등록된 기차표가 없어요. 커플을 연결하고 코레일 예매표를 붙여 보세요.</Text>
        )}
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 14 }} />
      </Sheet>

      {/* ---------- 시트: 메모 편집 ---------- */}
      <Sheet visible={sheet === 'memo'} onClose={() => setSheet(null)} title="홈 메모 · 낙서">
        <Field
          value={memoDraft}
          onChangeText={setMemoDraft}
          multiline
          maxLength={140}
          placeholder="둘만의 짧은 메모를 남겨 보세요"
          style={{ minHeight: 110, textAlignVertical: 'top', fontSize: 16, lineHeight: 23 }}
        />
        <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 6, textAlign: 'right' }}>{memoDraft.length} / 140</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Btn label="비우기" kind="ghost" onPress={() => setMemoDraft('')} style={{ flex: 1 }} />
          <Btn label="저장" onPress={saveMemo} style={{ flex: 2 }} />
        </View>
      </Sheet>

      {/* ---------- 시트: D-day ---------- */}
      <Sheet visible={sheet === 'dday'} onClose={() => setSheet(null)} title={`함께한 지 ${demo ? dplus : 0}일째`}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: c.ink }}>다음 만남</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: c.ink }}>{demo ? nextMeet : '—'}</Text>
        </View>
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

      {/* ---------- 시트: 프로필 ---------- */}
      <Sheet
        visible={sheet === 'profileP' || sheet === 'profileMe'}
        onClose={() => setSheet(null)}
        title={sheet === 'profileP' ? couple.partner.name : couple.me.name}
      >
        <View style={{ alignItems: 'center', paddingVertical: 8 }}>
          <Image
            source={sheet === 'profileP' ? couple.partner.avatar : couple.me.avatar}
            style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: c.glassBorder }}
          />
          <Text style={{ fontSize: 20, fontWeight: '900', color: c.ink, marginTop: 10, letterSpacing: -0.5 }}>
            {sheet === 'profileP' ? couple.partner.name : couple.me.name}
          </Text>
          <Text style={{ fontSize: 13, color: c.muted2, marginTop: 2 }}>
            {demo ? `함께한 지 ${dplus}일째 · 다음 만남 ${nextMeet}` : '아직 커플 연결 전이에요'}
          </Text>
        </View>
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 10 }} />
      </Sheet>
    </View>
  );
}

function WidgetRow({ label, sub, value, onChange, last }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.ink }}>{label}</Text>
        <Text style={{ fontSize: 12, color: c.muted2, marginTop: 2 }}>{sub}</Text>
      </View>
      <Toggle value={value} onValueChange={onChange} />
    </View>
  );
}

const s = StyleSheet.create({
  avatarWrap: { width: 58, height: 58 },
  avatar: {
    width: 58, height: 58, borderRadius: 29,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.94)', backgroundColor: '#fff',
  },
  ddNum: { fontSize: 23, fontWeight: '900', letterSpacing: -0.8, textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  ddChip: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, borderWidth: 1 },
  widget: {
    flex: 1, aspectRatio: 1, borderRadius: 26, padding: 13,
    backgroundColor: 'rgba(255,255,255,0.80)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 5,
    overflow: 'hidden',
  },
  widgetWide: { aspectRatio: 2.05, paddingHorizontal: 18, paddingVertical: 15 },
  korail: { fontSize: 13.5, fontWeight: '900', fontStyle: 'italic', color: '#000', letterSpacing: 0.2 },
  widgetMeta: { fontSize: 11.5, fontWeight: '700', color: 'rgba(0,0,0,0.72)', letterSpacing: -0.2 },
  route: { fontSize: 15.5, fontWeight: '800', color: '#000', letterSpacing: -0.4 },
  time: { fontSize: 21, fontWeight: '800', color: '#000', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  widgetFoot: { borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.14)', paddingTop: 7, flexDirection: 'row', justifyContent: 'space-between' },
  memoText: { color: '#000', fontWeight: '500', lineHeight: 20, letterSpacing: -0.3, marginTop: 6 },
  ticketCard: {
    backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)',
  },
});
