import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Image, Pressable, TextInput, ScrollView, Dimensions, Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme, allMilestones } from '../store';
import { Glass, Press, Sheet, Toggle, Btn, Field, Seg, Swatch } from '../ui';
import { IMG } from '../data';
import { todayStr, diffDays, fmtKo, fmtShort, weekday, hexToGlass } from '../utils';

const BG_COLORS = ['', '#FFFFFF', '#FFE4EC', '#E3F0FF', '#E6F7EA', '#FFF4D6', '#EDE4FF', '#111111'];
const TXT_COLORS = ['', '#FFFFFF', '#000000', '#1C1C1E', '#E0437A', '#2F6FD0'];
const DDAY_COLORS = ['#FFFFFF', '#FFE4EC', '#FFD1DC', '#FFF2A8', '#5BB3FF', '#000000'];

export default function HomeScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const {
    couple, ticket, partnerTicket, widgets, toggleWidget, memo, setMemo, widgetColors, updateWidgetColors, resetWidgetColors,
    ddayStyle, setDdayStyle, annivStart, annivNext, toast,
  } = app;

  const [sheet, setSheet] = useState(null);
  const [memoDraft, setMemoDraft] = useState(memo.text);
  const [memoMode, setMemoMode] = useState(memo.displayMode || 'both');
  const [ticketWho, setTicketWho] = useState('me');
  const [tDraft, setTDraft] = useState(ticket);
  const [ticketDraftPartner, setTicketDraftPartner] = useState(partnerTicket);
  const [decoDraft, setDecoDraft] = useState(ddayStyle.deco);

  const dplus = diffDays(todayStr(), annivStart) + 1;
  const milestones = useMemo(() => allMilestones(annivStart), [annivStart]);

  const hasT = ticket && !ticket.empty && ticket.dep;
  const hasPT = partnerTicket && !partnerTicket.empty && partnerTicket.dep;
  const showTicket = widgets.ticket && (hasT || hasPT);
  const showMemo = widgets.memo;
  const shown = (showTicket ? 1 : 0) + (showMemo ? 1 : 0);

  const openTicketSheet = (who) => {
    setTicketWho(who || 'me');
    setTDraft({ ...ticket });
    setTicketDraftPartner({ ...partnerTicket });
    setSheet('ticket');
  };
  const openMemo = () => {
    setMemoDraft(memo.text);
    setMemoMode(memo.displayMode || 'both');
    setSheet('memo');
  };
  const saveMemo = () => {
    setMemo({ ...memo, text: memoDraft, displayMode: memoMode });
    setSheet(null);
    toast('메모를 저장했어요');
  };
  const saveTicket = () => {
    const d = ticketWho === 'me' ? tDraft : ticketDraftPartner;
    if (!d.dep || !d.arr) { toast('출발역과 도착역을 입력해 주세요'); return; }
    if (ticketWho === 'me') app.setTicket({ ...d, empty: false });
    else app.setPartnerTicket({ ...d, empty: false });
    setSheet(null);
    toast('기차표를 저장했어요 🚆');
  };

  const wcT = widgetColors.ticketBg ? hexToGlass(widgetColors.ticketBg) : '';
  const wcTe = widgetColors.ticketText || '';
  const wcM = widgetColors.memoBg ? hexToGlass(widgetColors.memoBg) : '';
  const wcMe = widgetColors.memoText || '';

  const wide = shown === 1;

  return (
    <View style={{ flex: 1, backgroundColor: '#B6D2EA', overflow: 'hidden' }}>
      <Image source={IMG.homeBg} style={StyleSheet.absoluteFill} resizeMode="cover" />

      {shown > 0 ? (
        <LinearGradient
          colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0)']}
          locations={[0, 0.18]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}

      {/* 상단 블러 (safe-t + 132px) */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.26)', 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0.04)', 'rgba(0,0,0,0)']}
        locations={[0, 0.45, 0.78, 1]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 132 }}
      />

      {/* 길게 누르면 위젯 설정 */}
      <Pressable style={StyleSheet.absoluteFill} onLongPress={() => setSheet('widgets')} delayLongPress={550} />

      {/* 상단: [상대 프로필] · [장식 + N일째] · [내 프로필] */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 14, left: 14, right: 14, alignItems: 'center', zIndex: 5 }}>
        <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 36 }}>
          <Press onPress={() => setSheet('profileP')} style={s.avWrap}>
            <Image source={couple.partner.avatar} style={s.av} />
          </Press>

          <Press onPress={() => setSheet('dday')} style={{ marginTop: 10, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 4, paddingVertical: 2 }}>
            {ddayStyle.deco ? (
              <Text style={{ fontSize: 13, fontWeight: '700', color: ddayStyle.decoColor, lineHeight: 15, letterSpacing: -0.13, textShadowColor: 'rgba(0,0,0,0.42)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>
                {ddayStyle.deco}
              </Text>
            ) : null}
            <Text style={{ fontSize: 23, fontWeight: '900', color: ddayStyle.numColor, lineHeight: 26.5, letterSpacing: -0.7, textShadowColor: 'rgba(0,0,0,0.42)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>
              {dplus}일째
            </Text>
          </Press>

          <Press onPress={() => setSheet('profileMe')} style={s.avWrap}>
            <Image source={couple.me.avatar} style={s.av} />
          </Press>
        </View>
      </View>

      {/* 하단 위젯 */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 88, zIndex: 5, flexDirection: wide ? 'column' : 'row', gap: 10 }}>
        {showTicket ? (
          <Press
            onPress={() => openTicketSheet(hasT ? 'me' : 'partner')}
            style={[{ width: wide ? '100%' : undefined, flex: wide ? undefined : 1, aspectRatio: wide ? 2.05 / 1 : 1 }]}
          >
            <Glass
              intensity={24}
              dark={false}
              style={[s.widget, wide ? { paddingVertical: 16, paddingHorizontal: 18 } : null, wcT ? { backgroundColor: wcT } : null]}
            >
              <TicketBody
                t={hasT ? ticket : null}
                pt={hasPT ? partnerTicket : null}
                wide={wide}
                color={wcTe || '#000000'}
              />
            </Glass>
          </Press>
        ) : null}

        {showMemo ? (
          <Press onPress={openMemo} style={[{ width: wide ? '100%' : undefined, flex: wide ? undefined : 1, aspectRatio: wide ? 2.05 / 1 : 1 }]}>
            <Glass intensity={24} dark={false} style={[s.widget, wide ? { paddingVertical: 16, paddingHorizontal: 18 } : null, wcM ? { backgroundColor: wcM } : null]}>
              <MemoBody memo={memo} color={wcMe || '#000000'} />
            </Glass>
          </Press>
        ) : null}
      </View>

      {/* ---------- 시트: 홈 위젯 · 배경 설정 ---------- */}
      <Sheet visible={sheet === 'widgets'} onClose={() => setSheet(null)} title="홈 위젯 · 배경 설정">
        <View style={[s.setList, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.75)', borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)' }]}>
          <View style={s.setRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[s.st, { color: c.ink }]}>🚆 코레일 기차표 위젯</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>다음 기차 시간표를 홈에 보여줘요 (예약 없으면 자동 숨김)</Text>
            </View>
            <Toggle value={widgets.ticket} onValueChange={() => toggleWidget('ticket')} />
          </View>
          <View style={[s.setRow, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[s.st, { color: c.ink }]}>✏️ 메모 · 낙서 위젯</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>둘만의 메모와 손그림을 홈에 보여줘요</Text>
            </View>
            <Toggle value={widgets.memo} onValueChange={() => toggleWidget('memo')} />
          </View>
        </View>
        <Text style={[s.hint, { color: c.muted2 }]}>위젯을 끄면 커플 사진만 깔끔하게 보여요. 홈 화면을 길게 눌러도 이 설정을 열 수 있어요.</Text>
        <Btn label="🚆 코레일 기차표 등록 · 수정" kind="glass" onPress={() => openTicketSheet('me')} style={{ marginTop: 10 }} />
        <Btn label="🎨 위젯 색상 변경" kind="glass" onPress={() => setSheet('wcolors')} style={{ marginTop: 8 }} />
        <Btn label="💌 D-day 장식 변경" kind="glass" onPress={() => setSheet('dday')} style={{ marginTop: 8 }} />
        <Btn label="닫기" onPress={() => setSheet(null)} style={{ marginTop: 10 }} />
      </Sheet>

      {/* ---------- 시트: 위젯 색상 ---------- */}
      <Sheet visible={sheet === 'wcolors'} onClose={() => setSheet(null)} title="위젯 색상 변경">
        <Text style={[s.hint, { color: c.muted2 }]}>기차표와 메모 위젯의 유리 배경 색과 글자 색을 각각 바꿀 수 있어요.</Text>
        <ColorGroup label="🚆 기차표 위젯" bg={widgetColors.ticketBg} tx={widgetColors.ticketText}
          onBg={(v) => updateWidgetColors({ ticketBg: v })} onTx={(v) => updateWidgetColors({ ticketText: v })} />
        <ColorGroup label="✏️ 메모 위젯" bg={widgetColors.memoBg} tx={widgetColors.memoText}
          onBg={(v) => updateWidgetColors({ memoBg: v })} onTx={(v) => updateWidgetColors({ memoText: v })} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <Btn label="기본 유리로" kind="glass" onPress={() => { resetWidgetColors(); toast('기본 유리로 되돌렸어요'); }} style={{ flex: 1 }} />
          <Btn label="적용하기" onPress={() => { setSheet(null); toast('위젯 색상을 적용했어요'); }} style={{ flex: 1 }} />
        </View>
      </Sheet>

      {/* ---------- 시트: 기차표 수정 ---------- */}
      <Sheet visible={sheet === 'ticket'} onClose={() => setSheet(null)} title="코레일 기차표">
        <Seg
          options={[{ key: 'me', label: '내 기차' }, { key: 'partner', label: '상대 기차' }]}
          value={ticketWho}
          onChange={setTicketWho}
          style={{ marginBottom: 10 }}
        />
        {(() => {
          const d = ticketWho === 'me' ? tDraft : ticketDraftPartner;
          const set = (patch) => ticketWho === 'me' ? setTDraft((p) => ({ ...p, ...patch })) : setTicketDraftPartner((p) => ({ ...p, ...patch }));
          return (
            <View>
              <Text style={[s.lbl, { color: c.muted2 }]}>출발역</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Field style={{ flex: 1 }} value={d.dep} onChangeText={(v) => set({ dep: v })} placeholder="서울" />
                <Field style={{ flex: 1 }} value={d.arr} onChangeText={(v) => set({ arr: v })} placeholder="포항" />
              </View>
              <Text style={[s.lbl, { color: c.muted2 }]}>출발시간 · 도착시간</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Field style={{ flex: 1 }} value={d.depT} onChangeText={(v) => set({ depT: v })} placeholder="12:54" />
                <Field style={{ flex: 1 }} value={d.arrT} onChangeText={(v) => set({ arrT: v })} placeholder="15:20" />
              </View>
              <Text style={[s.lbl, { color: c.muted2 }]}>날짜</Text>
              <Field value={d.date} onChangeText={(v) => set({ date: v })} placeholder="2027-01-14" />
              <Text style={[s.lbl, { color: c.muted2 }]}>열차 · 좌석</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Field style={{ flex: 1 }} value={d.train} onChangeText={(v) => set({ train: v })} placeholder="무궁화" />
                <Field style={{ flex: 1 }} value={d.trainNo} onChangeText={(v) => set({ trainNo: v })} placeholder="1207" />
              </View>
              <Text style={[s.lbl, { color: c.muted2 }]}>좌석/메모</Text>
              <Field value={d.seat || ''} onChangeText={(v) => set({ seat: v })} placeholder="5호차 7A" />
              <Btn label="저장" onPress={saveTicket} style={{ marginTop: 14 }} />
            </View>
          );
        })()}
      </Sheet>

      {/* ---------- 시트: 메모 ---------- */}
      <Sheet visible={sheet === 'memo'} onClose={() => setSheet(null)} title="메모 · 낙서 위젯">
        <Text style={[s.lbl, { color: c.muted2 }]}>메모 내용</Text>
        <Field
          value={memoDraft}
          onChangeText={setMemoDraft}
          multiline
          maxLength={140}
          placeholder="둘만의 짧은 메모를 남겨 보세요"
          style={{ minHeight: 110, fontSize: 15, lineHeight: 22 }}
        />
        <Text style={[s.lbl, { color: c.muted2 }]}>표시 방식</Text>
        <Seg
          options={[{ key: 'both', label: '메모+낙서' }, { key: 'text', label: '메모만' }, { key: 'doodle', label: '낙서만' }]}
          value={memoMode}
          onChange={setMemoMode}
          small
          glass
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          <Btn label="비우기" kind="glass" onPress={() => setMemoDraft('')} style={{ flex: 1 }} />
          <Btn label="저장" onPress={saveMemo} style={{ flex: 2 }} />
        </View>
      </Sheet>

      {/* ---------- 시트: D-day ---------- */}
      <Sheet visible={sheet === 'dday'} onClose={() => setSheet(null)} title={`함께한 지 ${dplus}일째`}>
        <View style={{ alignItems: 'center', paddingVertical: 10 }}>
          {decoDraft ? <Text style={{ fontSize: 16, fontWeight: '700', color: ddayStyle.decoColor, marginBottom: 2 }}>{decoDraft}</Text> : null}
          <Text style={{ fontSize: 40, fontWeight: '900', color: c.ink, letterSpacing: -1.2 }}>{dplus}일째</Text>
        </View>
        <Text style={[s.lbl, { color: c.muted2 }]}>장식 문구</Text>
        <Field value={decoDraft} onChangeText={setDecoDraft} placeholder="˚₊· ꒰ა 🥐 ໒꒱ ·₊˚" />
        <Text style={[s.lbl, { color: c.muted2 }]}>장식 색</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DDAY_COLORS.map((col) => (
            <Swatch key={`d${col}`} color={col} selected={ddayStyle.decoColor === col} onPress={() => setDdayStyle((s) => ({ ...s, decoColor: col }))} />
          ))}
        </ScrollView>
        <Text style={[s.lbl, { color: c.muted2 }]}>숫자 색</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DDAY_COLORS.map((col) => (
            <Swatch key={`n${col}`} color={col} selected={ddayStyle.numColor === col} onPress={() => setDdayStyle((s) => ({ ...s, numColor: col }))} />
          ))}
        </ScrollView>
        <Btn label="장식 저장" onPress={() => { setDdayStyle((s) => ({ ...s, deco: decoDraft })); setSheet(null); toast('D-day 장식을 저장했어요'); }} style={{ marginTop: 8 }} />
        <View style={{ height: 14 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: c.ink }}>다음 만남</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: c.ink }}>{fmtKo(annivNext)}</Text>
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
        <Btn label="닫기" kind="glass" onPress={() => setSheet(null)} style={{ marginTop: 12 }} />
      </Sheet>

      {/* ---------- 시트: 프로필 카드 ---------- */}
      <Sheet
        visible={sheet === 'profileP' || sheet === 'profileMe'}
        onClose={() => setSheet(null)}
        title={sheet === 'profileP' ? couple.partner.name : couple.me.name}
      >
        <View style={{ alignItems: 'center', paddingVertical: 12 }}>
          <Image
            source={sheet === 'profileP' ? couple.partner.avatar : couple.me.avatar}
            style={{ width: 170, height: 170, borderRadius: 40, borderWidth: 3, borderColor: '#FFFFFF' }}
          />
          <Text style={{ fontSize: 23, fontWeight: '900', color: c.ink, marginTop: 12, letterSpacing: -0.7 }}>
            {sheet === 'profileP' ? couple.partner.name : couple.me.name}
          </Text>
          <Text style={{ fontSize: 13, color: c.muted2, marginTop: 3 }}>
            {sheet === 'profileP' ? '내 커플 · 우주 🩷 선영' : '내 프로필 · 우주 🩷 선영'}
          </Text>
          <Text style={{ fontSize: 13, color: c.muted2, marginTop: 2 }}>함께한 지 {dplus}일째 · 다음 만남 {fmtKo(annivNext)}</Text>
        </View>
        <Btn label="닫기" kind="glass" onPress={() => setSheet(null)} style={{ marginTop: 4 }} />
      </Sheet>
    </View>
  );
}

/* ---------- 위젯 본문 ---------- */
function TicketBody({ t, pt, wide, color }) {
  const hasT = !!t, hasPT = !!pt;
  const txt = { color };
  const op = (o) => ({ color, opacity: o });

  if (hasT !== hasPT) {
    // 하나만 있음 (단일)
    const s = hasT ? t : pt;
    const isMe = hasT;
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[s.korail, txt]}>KORAIL <Text style={{ fontWeight: '900' }}>KTX</Text></Text>
          <View style={[s.who, isMe ? null : s.whoPartner]}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: isMe ? '#FFFFFF' : '#000000' }}>{isMe ? '나' : '상대'}</Text>
          </View>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[{ fontSize: 15.5, fontWeight: '700', letterSpacing: -0.3 }, txt]}>{s.dep}</Text>
            <Text style={[{ fontSize: 14, opacity: 0.75 }, txt]}>→</Text>
            <Text style={[{ fontSize: 15.5, fontWeight: '700', letterSpacing: -0.3 }, txt]}>{s.arr}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
            <Text style={[{ fontSize: 21, fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] }, txt]}>{s.depT}</Text>
            <Text style={[{ fontSize: 17, opacity: 0.85 }, txt]}>⟶</Text>
            <Text style={[{ fontSize: 21, fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] }, txt]}>{s.arrT}</Text>
          </View>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.14)', paddingTop: 7, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[{ fontSize: 11.5, fontWeight: '700', letterSpacing: -0.2 }, txt]}>{fmtShort(s.date)} ({weekday(s.date)})</Text>
          <Text style={[{ fontSize: 11.5, fontWeight: '700', letterSpacing: -0.2 }, txt]}>{s.train} {s.trainNo || ''}</Text>
        </View>
      </View>
    );
  }

  if (wide) {
    // 둘 다 있고 넓은 카드 → 좌우 2단
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[s.korail, txt]}>KORAIL <Text style={{ fontWeight: '900' }}>KTX</Text></Text>
          <Text style={[{ fontSize: 11.5, fontWeight: '700', opacity: 0.85, letterSpacing: -0.2 }, txt]}>내 기차 · 상대 기차</Text>
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <WideCol tk={t} who="나" partner={false} color={color} />
          <View style={{ width: 1, height: '84%', backgroundColor: 'rgba(0,0,0,0.14)', marginHorizontal: 12 }} />
          <WideCol tk={pt} who="상대" partner color={color} />
        </View>
      </View>
    );
  }

  // 둘 다 있고 2칸 카드 → 위아래 스택
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={[s.korail, txt]}>KORAIL <Text style={{ fontWeight: '900' }}>KTX</Text></Text>
        <Text style={[{ fontSize: 11.5, fontWeight: '700', opacity: 0.85 }, txt]}>열차승차권</Text>
      </View>
      <View style={{ flex: 1, justifyContent: 'space-evenly', marginTop: 6, gap: 4 }}>
        <StackRow tk={t} who="나" partner={false} color={color} />
        <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.12)', marginVertical: 1 }} />
        <StackRow tk={pt} who="상대" partner color={color} />
      </View>
    </View>
  );
}

function WideCol({ tk, who, partner, color }) {
  return (
    <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <View style={[s.who, partner ? s.whoPartner : null]}>
          <Text style={{ fontSize: 10, fontWeight: '800', color: partner ? '#000000' : '#FFFFFF' }}>{who}</Text>
        </View>
        <Text numberOfLines={1} style={{ fontSize: 10.5, fontWeight: '700', color, opacity: 0.68 }}>{fmtShort(tk.date)} · {tk.train} {tk.trainNo || ''}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 3 }}>
        <Text style={{ fontSize: 14.5, fontWeight: '700', color, letterSpacing: -0.3 }}>{tk.dep}</Text>
        <Text style={{ fontSize: 14, color, opacity: 0.75 }}>→</Text>
        <Text style={{ fontSize: 14.5, fontWeight: '700', color, letterSpacing: -0.3 }}>{tk.arr}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color, letterSpacing: -0.6, fontVariant: ['tabular-nums'] }}>{tk.depT}</Text>
        <Text style={{ fontSize: 15, color, opacity: 0.85 }}>→</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color, letterSpacing: -0.6, fontVariant: ['tabular-nums'] }}>{tk.arrT}</Text>
      </View>
    </View>
  );
}

function StackRow({ tk, who, partner, color }) {
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <View style={[s.who, partner ? s.whoPartner : null]}>
          <Text style={{ fontSize: 10, fontWeight: '800', color: partner ? '#000000' : '#FFFFFF' }}>{who}</Text>
        </View>
        <Text numberOfLines={1} style={{ fontSize: 13.5, fontWeight: '800', color, letterSpacing: -0.4 }}>{tk.dep} → {tk.arr}</Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 14.5, fontWeight: '800', color, letterSpacing: -0.4 }}>{tk.depT}→{tk.arrT}</Text>
        <Text style={{ fontSize: 11, fontWeight: '600', color, opacity: 0.72 }}>{fmtShort(tk.date)} {tk.train}</Text>
      </View>
    </View>
  );
}

function MemoBody({ memo, color }) {
  const mode = memo.displayMode || 'both';
  const showText = mode !== 'doodle';
  const showDoodle = mode !== 'text';
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      {showText ? (
        <Text style={{ fontSize: 14, fontWeight: '400', lineHeight: 19.9, letterSpacing: -0.2, color }} numberOfLines={mode === 'both' ? 4 : 7}>
          {memo.text || '　'}
        </Text>
      ) : null}
      {showDoodle ? (
        <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height: mode === 'doodle' ? '100%' : '46%', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 }, mode === 'doodle' ? { padding: 10 } : null]}>
          <Svg viewBox="0 0 140 76" width="86%" height="92%">
            <Path d="M14 72 C10 46 26 26 44 26 C62 26 74 44 72 72" stroke="#111111" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d="M68 72 C66 44 78 26 96 26 C114 26 128 46 126 72" stroke="#111111" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Circle cx={36} cy={47} r={2.4} fill="#111111" />
            <Circle cx={54} cy={47} r={2.4} fill="#111111" />
            <Path d="M42 53 q3.5 4.5 7 0" stroke="#111111" strokeWidth={2.6} strokeLinecap="round" fill="none" />
            <Circle cx={88} cy={47} r={2.4} fill="#111111" />
            <Circle cx={106} cy={47} r={2.4} fill="#111111" />
            <Path d="M94 53 q3.5 4.5 7 0" stroke="#111111" strokeWidth={2.6} strokeLinecap="round" fill="none" />
            <Path d="M70 6 c-4 -6 -12 -3 -9 4 c2 5 9 8 9 8 s7 -3 9 -8 c3 -7 -5 -10 -9 -4 z" fill="#111111" />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

function ColorGroup({ label, bg, tx, onBg, onTx }) {
  const c = useTheme();
  return (
    <View style={{ padding: 13, borderRadius: 18, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)', borderWidth: 1, borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)', marginTop: 10 }}>
      <Text style={{ fontSize: 14, fontWeight: '800', color: c.ink, marginBottom: 8 }}>{label}</Text>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: c.muted2, marginBottom: 4 }}>배경 색</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {BG_COLORS.map((col, i) => (
          <Swatch key={`b${i}`} color={col || '#FFFFFF'} selected={bg === col} onPress={() => onBg(col)} size={28} />
        ))}
      </ScrollView>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: c.muted2, marginBottom: 4, marginTop: 2 }}>글자 색</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {TXT_COLORS.map((col, i) => (
          <Swatch key={`t${i}`} color={col || '#000000'} selected={tx === col} onPress={() => onTx(col)} size={28} />
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  avWrap: { width: 58, height: 58 },
  av: {
    width: 58, height: 58, borderRadius: 29,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.94)', backgroundColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.20, shadowRadius: 9, shadowOffset: { width: 0, height: 6 },
  },
  widget: {
    flex: 1, borderRadius: 26, paddingVertical: 13, paddingHorizontal: 14, overflow: 'hidden',
  },
  korail: { fontStyle: 'italic', fontWeight: '900', fontSize: 13.5, letterSpacing: 0.13 },
  who: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 99, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  whoPartner: { backgroundColor: 'rgba(0,0,0,0.14)' },
  setList: { borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', overflow: 'hidden' },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 13 },
  st: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3, color: '#000000' },
  ss: { fontSize: 12, color: '#6B6B70', marginTop: 1, lineHeight: 16 },
  hint: { fontSize: 12, color: '#6B6B70', lineHeight: 17.4, marginTop: 8 },
  lbl: { fontSize: 12.5, fontWeight: '700', color: '#6B6B70', marginTop: 12, marginBottom: 6 },
});

