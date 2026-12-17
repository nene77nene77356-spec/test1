import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Confirm, Btn, Field, Toggle, Swatch } from '../ui';
import { todayStr, diffDays, fmtKo, ddayLabel, hexToGlass } from '../utils';

const BG_COLORS = ['', '#FFFFFF', '#FFE4EC', '#E3F0FF', '#E6F7EA', '#FFF4D6', '#EDE4FF', '#111111'];
const TXT_COLORS = ['', '#FFFFFF', '#000000', '#1C1C1E', '#E0437A', '#2F6FD0'];

export default function MyScreen({ onGoTab }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const {
    scheme, theme, setTheme, couple, widgets, toggleWidget, widgetColors, updateWidgetColors, resetWidgetColors,
    annivStart, annivNext, setAnnivStart, setAnnivNext, toast, logout, demo, setDemo, resetDemoData, visited,
  } = app;

  const [sheet, setSheet] = useState(null);
  const [faceLock, setFaceLock] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [picker, setPicker] = useState({ which: 'start', y: 2026, m: 1, d: 8 });

  const dplus = diffDays(todayStr(), annivStart) + 1;
  const dday = ddayLabel(annivNext);
  const dark = scheme === 'dark';

  const openPicker = (which) => {
    const val = which === 'start' ? annivStart : annivNext;
    const [y, m, d] = val.split('-').map(Number);
    setPicker({ which, y, m, d });
    setSheet('date');
  };
  const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
  const stepPicker = (field, delta) => {
    setPicker((p) => {
      let { y, m, d } = p;
      if (field === 'y') y = Math.max(2000, Math.min(2100, y + delta));
      if (field === 'm') { m += delta; if (m < 1) { m = 12; y -= 1; } if (m > 12) { m = 1; y += 1; } }
      if (field === 'd') d += delta;
      const maxD = daysInMonth(y, m);
      if (d < 1) d = maxD;
      if (d > maxD) d = 1;
      return { ...p, y, m, d };
    });
  };
  const savePicker = () => {
    const str = `${picker.y}-${String(picker.m).padStart(2, '0')}-${String(picker.d).padStart(2, '0')}`;
    if (picker.which === 'start') { setAnnivStart(str); toast('시작일을 저장했어요 · ' + (diffDays(todayStr(), str) + 1) + '일째'); }
    else { setAnnivNext(str); toast('다음 만남을 저장했어요 · ' + ddayLabel(str)); }
    setSheet(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 14, paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2, marginBottom: 12, marginHorizontal: 4 }}>
          <Text style={{ fontSize: 28, fontWeight: '900', letterSpacing: -1.12, color: c.ink }}>마이</Text>
          <Glass style={{ borderRadius: 17, padding: 3, flexDirection: 'row', gap: 2, height: 34 }}>
            {[['light', '화이트'], ['dark', '다크'], ['system', '시스템']].map(([k, l]) => {
              const on = theme === k;
              return (
                <Press key={k} onPress={() => { setTheme(k); toast(k === 'dark' ? '다크 모드를 적용했어요' : k === 'system' ? '시스템 설정을 적용했어요' : '화이트 모드를 적용했어요'); }}
                  style={{ height: 28, borderRadius: 14, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (dark ? '#FFFFFF' : '#000000') : 'transparent' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: on ? (dark ? '#000000' : '#FFFFFF') : c.segText }} numberOfLines={1}>{l}</Text>
                </Press>
              );
            })}
          </Glass>
        </View>

        {/* 프로필 카드 */}
        <Glass intensity={24} style={{ borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flexDirection: 'row', width: 92 }}>
            <Image source={couple.partner.avatar} style={[s.pav, { zIndex: 2 }]} />
            <Image source={couple.me.avatar} style={[s.pav, { marginLeft: -22, zIndex: 1 }]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '900', letterSpacing: -0.54, color: c.ink }}>{couple.title}</Text>
            <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 2 }}>{dplus}일째 · {fmtKo(annivStart)}부터</Text>
          </View>
        </Glass>

        {/* 홈 위젯 */}
        <View style={[s.group, { backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.45)', borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.58)' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, paddingTop: 13, paddingHorizontal: 16, paddingBottom: 4 }}>홈 위젯</Text>
          <Press onPress={() => onGoTab && onGoTab('home')} style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>홈 위젯 · 배경 · 프로필 편집</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>홈을 길게 눌러도 배경·위젯·기차표를 편집할 수 있어요</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={c.muted} />
          </Press>
          <View style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>🚆 코레일 기차표 위젯</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>홈 아래 왼쪽 카드 표시</Text>
            </View>
            <Toggle value={widgets.ticket} onValueChange={() => toggleWidget('ticket')} />
          </View>
          <View style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>✏️ 메모 · 낙서 위젯</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>홈 아래 오른쪽 카드 표시</Text>
            </View>
            <Toggle value={widgets.memo} onValueChange={() => toggleWidget('memo')} />
          </View>
          <Press onPress={() => setSheet('wcolors')} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>위젯 색상 변경</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>기차표 · 메모 위젯 배경색 및 글자색</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={c.muted} />
          </Press>
        </View>

        {/* 기념일 · 다음 만남 */}
        <View style={[s.group, { backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.45)', borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.58)' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, paddingTop: 13, paddingHorizontal: 16, paddingBottom: 4 }}>기념일 · 다음 만남</Text>
          <Press onPress={() => openPicker('start')} style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>함께한 시작일</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>{fmtKo(annivStart)} · {dplus}일째</Text>
            </View>
            <View style={[s.dateChip, { backgroundColor: c.chip }]}><Text style={{ fontSize: 13, fontWeight: '700', color: c.ink }}>{annivStart}</Text></View>
          </Press>
          <Press onPress={() => openPicker('next')} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>다음 만남</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>{fmtKo(annivNext)} · {dday}</Text>
            </View>
            <View style={[s.dateChip, { backgroundColor: c.chip }]}><Text style={{ fontSize: 13, fontWeight: '700', color: c.ink }}>{annivNext}</Text></View>
          </Press>
        </View>

        {/* 안전 · 계정 */}
        <View style={[s.group, { backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.45)', borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.58)' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, paddingTop: 13, paddingHorizontal: 16, paddingBottom: 4 }}>안전 · 계정</Text>
          <Press onPress={() => setSheet({ safety: 'report' })} style={s.row}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>🚨 신고 · 차단</Text><Text style={[s.ss, { color: c.muted2 }]}>불쾌한 메시지·프로필 신고/차단</Text></View>
            <Ionicons name="chevron-forward" size={17} color={c.muted} />
          </Press>
          <Press onPress={() => setSheet({ safety: 'breakup' })} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>💔 커플 해제</Text><Text style={[s.ss, { color: c.muted2 }]}>사진 내보내기 · 대화 보관 · 데이터 삭제 선택</Text></View>
            <Ionicons name="chevron-forward" size={17} color={c.muted} />
          </Press>
          <Press onPress={() => setSheet({ safety: 'delete' })} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>🗑️ 계정 삭제</Text><Text style={[s.ss, { color: c.muted2 }]}>본인 계정·개인정보 영구 삭제</Text></View>
            <Ionicons name="chevron-forward" size={17} color={c.muted} />
          </Press>
          <View style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>🔒 Face ID 앱 잠금</Text><Text style={[s.ss, { color: c.muted2 }]}>잠금 시 알림 미리보기를 숨겨요 (Expo 네이티브 기능)</Text></View>
            <Toggle value={faceLock} onValueChange={(v) => { setFaceLock(v); toast(v ? 'Face ID 앱 잠금을 켰어요 🔒 (데모)' : 'Face ID 앱 잠금을 껐어요'); }} />
          </View>
        </View>

        {/* 프로토타입 · 데모 데이터 */}
        <View style={[s.group, { backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.45)', borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.58)' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, paddingTop: 13, paddingHorizontal: 16, paddingBottom: 4 }}>프로토타입</Text>
          <View style={s.row}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>데모 데이터로 미리보기</Text><Text style={[s.ss, { color: c.muted2 }]}>끄면 빈 데이터로 시작해요</Text></View>
            <Toggle value={demo} onValueChange={(v) => { setDemo(v); if (v) { resetDemoData(); toast('데모 데이터를 채웠어요'); } else toast('새 데이터로 시작해요'); }} />
          </View>
          <Press onPress={() => { resetDemoData(); setDemo(true); toast('데모 데이터를 초기화했어요'); }} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: c.ink }]}>데모 데이터 초기화</Text><Text style={[s.ss, { color: c.muted2 }]}>기차표 · 메모 · 공유 · 핀 · 대화를 기본값으로</Text></View>
            <Ionicons name="refresh" size={18} color={c.muted} />
          </Press>
          <Press onPress={() => setConfirm({ title: '로그아웃할까요?', desc: '온보딩 화면으로 돌아갑니다.', yes: '로그아웃', onYes: () => { logout(); } })} style={[s.row, { borderTopWidth: 1, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}><Text style={[s.st, { color: '#D70015' }]}>로그아웃</Text><Text style={[s.ss, { color: c.muted2 }]}>온보딩으로 돌아가기</Text></View>
            <Ionicons name="log-out-outline" size={18} color="#D70015" />
          </Press>
        </View>

        {/* 앱 정보 */}
        <View style={[s.group, { backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.45)', borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.58)' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2, paddingTop: 13, paddingHorizontal: 16, paddingBottom: 4 }}>앱 정보</Text>
          <View style={[s.row, { alignItems: 'center' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[s.st, { color: c.ink }]}>폭닥 (Pokdak)</Text>
              <Text style={[s.ss, { color: c.muted2 }]}>v0.1 인터랙티브 프로토타입 · 블랙 앤 화이트 리퀴드 글래스</Text>
            </View>
            <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 11, backgroundColor: c.chip }}><Text style={{ fontSize: 11.5, fontWeight: '800', color: c.ink }}>미니앱</Text></View>
          </View>
        </View>
      </ScrollView>

      {/* 위젯 색상 */}
      <Sheet visible={sheet === 'wcolors'} onClose={() => setSheet(null)} title="위젯 색상 변경">
        <ColorGroup label="🚆 기차표 위젯" bg={widgetColors.ticketBg} tx={widgetColors.ticketText} onBg={(v) => updateWidgetColors({ ticketBg: v })} onTx={(v) => updateWidgetColors({ ticketText: v })} />
        <ColorGroup label="✏️ 메모 위젯" bg={widgetColors.memoBg} tx={widgetColors.memoText} onBg={(v) => updateWidgetColors({ memoBg: v })} onTx={(v) => updateWidgetColors({ memoText: v })} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Btn label="기본 유리로" kind="glass" onPress={() => { resetWidgetColors(); toast('기본 유리로 되돌렸어요'); }} style={{ flex: 1 }} />
          <Btn label="적용하기" onPress={() => { setSheet(null); toast('위젯 색상을 적용했어요'); }} style={{ flex: 1 }} />
        </View>
      </Sheet>

      {/* 기념일 날짜 선택 (가운데 정렬 스테퍼) */}
      <Sheet visible={sheet === 'date'} onClose={() => setSheet(null)} title={picker.which === 'start' ? '함께한 시작일' : '다음 만남'}>
        <View style={{ alignItems: 'center', paddingVertical: 10 }}>
          <Text style={{ fontSize: 30, fontWeight: '900', color: c.ink, letterSpacing: -1 }}>{picker.y}.{String(picker.m).padStart(2, '0')}.{String(picker.d).padStart(2, '0')}</Text>
          <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 4 }}>{fmtKo(`${picker.y}-${String(picker.m).padStart(2, '0')}-${String(picker.d).padStart(2, '0')}`)}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 6 }}>
          {[['y', '년'], ['m', '월'], ['d', '일']].map(([k, l]) => (
            <View key={k} style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2, marginBottom: 6 }}>{l}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Press onPress={() => stepPicker(k, -1)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="remove" size={17} color={c.ink} />
                </Press>
                <Text style={{ minWidth: 38, textAlign: 'center', fontSize: 17, fontWeight: '800', color: c.ink }}>{k === 'y' ? picker.y : k === 'm' ? picker.m : picker.d}</Text>
                <Press onPress={() => stepPicker(k, 1)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="add" size={17} color={c.ink} />
                </Press>
              </View>
            </View>
          ))}
        </View>
        <Btn label="저장" onPress={savePicker} style={{ marginTop: 16 }} />
      </Sheet>

      {/* 안전 안내 */}
      <Sheet visible={!!(sheet && sheet.safety)} onClose={() => setSheet(null)} title={sheet && sheet.safety === 'report' ? '🚨 신고 · 차단 안내' : sheet && sheet.safety === 'breakup' ? '💔 커플 해제' : '🗑️ 계정 삭제'}>
        <View style={{ gap: 10 }}>
          {sheet && sheet.safety === 'report' ? (
            <>
              <Text style={[s.bodyTxt, { color: c.ink2 }]}>대화·사진·프로필을 운영팀에 신고하면 검토 후 24시간 이내 조치돼요. 상대에게는 신고 사실이 알려지지 않아요.</Text>
              <Text style={[s.bodyTxt, { color: c.ink2 }]}>차단하면 상대의 메시지·프로필이 즉시 숨겨지고 서로 새 메시지를 보낼 수 없어요.</Text>
            </>
          ) : null}
          {sheet && sheet.safety === 'breakup' ? (
            <>
              <Text style={[s.bodyTxt, { color: c.ink2 }]}>해제하면 둘 다 솔로 모드로 돌아가요. 공동 펫과 코인은 동결·보관되고, 같은 상대와 재연결하면 그대로 복구돼요.</Text>
              <Btn label="커플 해제하기" kind="danger" onPress={() => { setSheet(null); setConfirm({ title: '정말 커플 해제할까요?', desc: '해제하면 둘 다 솔로 모드로 돌아가요.', yes: '커플 해제', danger: true, onYes: () => toast('데모: 커플 해제 완료 · 솔로 모드로 돌아왔어요') }); }} />
            </>
          ) : null}
          {sheet && sheet.safety === 'delete' ? (
            <>
              <Text style={[s.bodyTxt, { color: c.ink2 }]}>프로토타입이라 실제 삭제는 일어나지 않아요.</Text>
              <Text style={[s.bodyTxt, { color: c.ink2 }]}>실제 앱에서는 본인 계정·개인정보가 영구 삭제되고 상대 사본은 익명화돼요.</Text>
              <Btn label="계정 삭제 요청" kind="danger" onPress={() => { setSheet(null); setConfirm({ title: '계정 삭제 요청', desc: '프로토타입이라 실제 삭제는 일어나지 않아요.', yes: '확인', onYes: () => toast('데모: 계정 삭제 요청이 접수된 것으로 처리했어요') }); }} />
            </>
          ) : null}
          <Btn label="닫기" kind="glass" onPress={() => setSheet(null)} />
        </View>
      </Sheet>

      <Confirm visible={!!confirm} {...(confirm || {})} onClose={() => setConfirm(null)} />
    </View>
  );
}

function ColorGroup({ label, bg, tx, onBg, onTx }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  return (
    <View style={{ padding: 13, borderRadius: 18, backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)', borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)', marginTop: 10 }}>
      <Text style={{ fontSize: 14, fontWeight: '800', color: c.ink, marginBottom: 8 }}>{label}</Text>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: c.muted2, marginBottom: 4 }}>배경 색</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {BG_COLORS.map((col, i) => <Swatch key={`b${i}`} color={col || '#FFFFFF'} selected={bg === col} onPress={() => onBg(col)} size={28} />)}
      </View>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: c.muted2, marginBottom: 4, marginTop: 2 }}>글자 색</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {TXT_COLORS.map((col, i) => <Swatch key={`t${i}`} color={col || '#000000'} selected={tx === col} onPress={() => onTx(col)} size={28} />)}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  pav: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#EAEAEA', shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 7, shadowOffset: { width: 0, height: 4 } },
  group: { borderRadius: 24, marginTop: 12, overflow: 'hidden', borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 16, borderTopWidth: 0 },
  st: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3, color: '#000000' },
  ss: { fontSize: 12, color: '#6B6B70', marginTop: 1, lineHeight: 16.2 },
  dateChip: { height: 38, borderRadius: 12, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  bodyTxt: { fontSize: 14, lineHeight: 21, color: '#333333' },
});
