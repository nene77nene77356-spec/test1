import React, { useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput, useWindowDimensions, Platform,
} from 'react-native';
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Confirm, Btn, Field, Chip, Swatch, Empty } from '../ui';
import { KOREA_MUNI } from '../korea-map-data';
import { WEEKLY_REPORT, TILE_IMG, TILE_CAPTION } from '../data';
import { todayStr, fmtKo, fmtShort, diffDays, uid, clamp, cleanRegionText, contrastForHex, hexToGlass } from '../utils';

const HEART_SEGS = [
  { key: 'calendar', label: '달력' },
  { key: 'records', label: '기록' },
  { key: 'map', label: '지도' },
  { key: 'share', label: '공유' },
];

const MAP_COLORS = ['#111111', '#0A84FF', '#FF3B30', '#FF9500', '#34C759', '#AF52DE', '#FF2D55', '#8E8E93'];
const PIN_STATUS = { want: '가고 싶음', planned: '갈 예정', done: '다녀옴' };

export default function SpaceScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [seg, setSeg] = useState('map');

  return (
    <View style={{ flex: 1, backgroundColor: c.scheme === 'dark' ? '#000000' : '#FFFFFF' }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 14, paddingBottom: 110 + insets.bottom, minHeight: '100%' }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 상단 세그먼트 (sticky) */}
        <Glass intensity={26} style={{ borderRadius: 34, padding: 2, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', padding: 4, borderRadius: 28, gap: 2 }}>
            {HEART_SEGS.map((s) => {
              const on = s.key === seg;
              const dark = c.scheme === 'dark';
              return (
                <Press
                  key={s.key}
                  onPress={() => setSeg(s.key)}
                  style={{
                    flex: 1, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: on ? (dark ? '#FFFFFF' : '#000000') : 'transparent',
                    shadowColor: '#000', shadowOpacity: on ? 0.22 : 0, shadowRadius: 7, shadowOffset: { width: 0, height: 4 },
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '700', letterSpacing: -0.3, color: on ? (dark ? '#000000' : '#FFFFFF') : c.segText }}>{s.label}</Text>
                </Press>
              );
            })}
          </View>
        </Glass>

        {seg === 'map' ? <MapView /> : null}
        {seg === 'calendar' ? <CalendarView /> : null}
        {seg === 'records' ? <RecordsView /> : null}
        {seg === 'share' ? <ShareView /> : null}
      </ScrollView>
    </View>
  );
}

/* ============================================================
   지도 (대한민국 162개 시·군·구 SVG)
   ============================================================ */
function MapView() {
  const c = useTheme();
  const app = useApp();
  const { visited, toggleVisited, mapColor, setMapColor, pins, addPin, cyclePinStatus, deletePin, toast } = app;
  const [zoom, setZoom] = useState(1);
  const [sheet, setSheet] = useState(null);
  const [q, setQ] = useState('');
  const [pinName, setPinName] = useState('');
  const [pinRegion, setPinRegion] = useState('');
  const [pinStatus, setPinStatus] = useState('want');

  const visitedCount = useMemo(() => KOREA_MUNI.filter((m) => visited[m.id]).length, [visited]);
  const labelOn = contrastForHex(mapColor);
  const zoomed = zoom > 1.02;

  const visBox = (() => {
    const w = 400 / zoom, h = 520 / zoom;
    return { x: (400 - w) / 2, y: (520 - h) / 2, w, h };
  })();

  const colorByText = (remove) => {
    const txt = cleanRegionText(q).replace(/\s+/g, '');
    if (!txt) { toast('지역 이름을 입력해 주세요'); return; }
    const hits = KOREA_MUNI.filter((m) => ((m.prov === m.name ? m.name : m.prov + m.name).replace(/\s+/g, '')).includes(txt) || m.name === txt);
    if (!hits.length) { toast('일치하는 지역이 없어요'); return; }
    hits.forEach((m) => {
      if (remove) { if (visited[m.id]) toggleVisited(m.id); }
      else if (!visited[m.id]) toggleVisited(m.id);
    });
    toast((remove ? '색칠을 지웠어요 · ' : '색칠했어요 · ') + hits.slice(0, 3).map((m) => m.name).join(', ') + (hits.length > 3 ? ` 외 ${hits.length - 3}곳` : ''));
    setQ('');
  };

  const addPinNow = () => {
    if (!pinName.trim()) { toast('장소 이름을 입력해 주세요'); return; }
    addPin({ name: pinName.trim(), region: pinRegion.trim(), status: pinStatus, cat: '' });
    setPinName(''); setPinRegion(''); setPinStatus('want');
    toast('핀을 추가했어요 📍');
  };

  const mapSize = 390;

  return (
    <View>
      <Glass intensity={22} style={{ borderRadius: 28, paddingTop: 18, paddingBottom: 16, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 21, fontWeight: '900', color: c.ink, letterSpacing: -0.74 }}>데이트 지도</Text>
            <Text style={{ fontSize: 13, color: c.muted2, marginTop: 2 }}>아래에 지역 이름을 적으면 자동으로 색칠돼요</Text>
          </View>
          <Press
            onPress={() => setSheet('color')}
            style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)', borderWidth: 1, borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.2)' : '#FFFFFF' }}
          >
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: mapColor, borderWidth: 1, borderColor: 'rgba(0,0,0,0.2)', marginRight: 6 }} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: c.ink }}>색깔 변경</Text>
          </Press>
        </View>

        {/* 지도 */}
        <View style={{ marginTop: 10, marginBottom: 6, width: '100%', height: mapSize, backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 1, borderColor: 'rgba(0,0,0,0.10)', overflow: 'hidden' }}>
          <Svg width="100%" height="100%" viewBox={`${visBox.x} ${visBox.y} ${visBox.w} ${visBox.h}`} preserveAspectRatio="xMidYMid meet">
            <Rect x="0" y="0" width="400" height="520" fill="#FFFFFF" />
            {KOREA_MUNI.map((m) => {
              const vis = !!visited[m.id];
              return (
                <Path
                  key={m.id}
                  d={m.d}
                  fill={vis ? mapColor : '#FFFFFF'}
                  stroke="#1C1C1E"
                  strokeWidth={0.65}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  onPress={() => { toggleVisited(m.id); toast(m.name + (vis ? ' 색칠 취소' : ' 색칠!')); }}
                />
              );
            })}
            {zoomed ? KOREA_MUNI.map((m) => {
              const vis = !!visited[m.id];
              const fs = m.a > 260 ? 5.6 : (m.a > 90 ? 4.3 : (m.a > 30 ? 3.2 : 2.3));
              return (
                <SvgText key={`l${m.id}`} x={m.cx} y={m.cy} fontSize={fs} fontWeight="700" fill={vis ? labelOn : '#000000'} textAnchor="middle">
                  {m.name}
                </SvgText>
              );
            }) : null}
          </Svg>

          <View style={{ position: 'absolute', left: 10, top: 10, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#000000' }}>{Math.round(zoom * 100)}%</Text>
          </View>

          <View style={{ position: 'absolute', right: 10, top: 10, gap: 5 }}>
            <MapBtn label="+" onPress={() => setZoom((z) => clamp(+(z + 0.6).toFixed(2), 1, 4))} />
            <MapBtn label="−" onPress={() => setZoom((z) => clamp(+(z - 0.6).toFixed(2), 1, 4))} />
            <MapBtn label="⟲" small onPress={() => setZoom(1)} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 2 }}>
          <Press onPress={() => setSheet('visited')} style={[s.statChip, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)' }]}>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.ink }}>🎨 색칠한 지역 {visitedCount} / {KOREA_MUNI.length}곳 ▾</Text>
          </Press>
          <Press onPress={() => setSheet('pinlist')} style={[s.statChip, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)' }]}>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.ink }}>📍 저장한 핀 {pins.length}개 ▾</Text>
          </Press>
        </View>

        {/* 지역 이름으로 색칠하기 */}
        <View style={[s.addBox, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.7)', borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)' }]}>
          <Text style={{ fontSize: 13.5, fontWeight: '700', color: c.ink }}>🎨 지역 이름으로 색칠하기</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Field style={{ flex: 1, height: 42, fontSize: 14 }} value={q} onChangeText={setQ} placeholder="예: 수원, 이천, 강릉, 여수" />
            <Btn label="색칠" small onPress={() => colorByText(false)} style={{ height: 42, paddingHorizontal: 13 }} />
            <Btn label="지우기" small kind="glass" onPress={() => colorByText(true)} style={{ height: 42, paddingHorizontal: 13 }} />
          </View>
        </View>

        {/* 핀 목록 */}
        <View style={{ marginTop: 8 }}>
          {pins.length ? pins.map((p) => (
            <View key={p.id} style={s.pinRow}>
              <View style={s.pinDot} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 14.5, fontWeight: '700', color: c.ink }} numberOfLines={1}>{p.name}</Text>
                <Text style={{ fontSize: 12, color: c.muted2 }} numberOfLines={1}>
                  {p.region || '지역 미지정'}{p.date ? ` · ${p.date}` : ''}{p.cat ? ` · ${p.cat}` : ''}
                </Text>
              </View>
              <Press onPress={() => cyclePinStatus(p.id)} style={[s.badge, p.status === 'done' ? s.badgeDone : (c.scheme === 'dark' ? { backgroundColor: 'rgba(255,255,255,0.1)' } : s.badgeWant)]}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: p.status === 'done' ? '#FFFFFF' : c.ink }}>{PIN_STATUS[p.status] || PIN_STATUS.want}</Text>
              </Press>
              <Press onPress={() => deletePin(p.id)} style={[s.badge, { paddingHorizontal: 7, backgroundColor: c.chip }]}>
                <Ionicons name="close" size={12} color={c.ink} />
              </Press>
            </View>
          )) : <Empty text="아직 저장한 장소가 없어요. 데이트하고 싶은 곳을 추가해 보세요!" />}
        </View>

        {/* 핀 추가 */}
        <View style={[s.addBox, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.7)', borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)' }]}>
          <Text style={{ fontSize: 13.5, fontWeight: '700', color: c.ink }}>📍 핀 추가 · 버킷리스트</Text>
          <Field style={{ height: 42, marginTop: 8, fontSize: 14 }} value={pinName} onChangeText={setPinName} placeholder="장소 이름 (예: 포항 죽도시장)" />
          <Field style={{ height: 42, marginTop: 8, fontSize: 14 }} value={pinRegion} onChangeText={setPinRegion} placeholder="지역 (예: 경기 평택시)" />
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
            {['want', 'planned', 'done'].map((st) => (
              <Press key={st} onPress={() => setPinStatus(st)} style={[s.badge, { paddingVertical: 7, paddingHorizontal: 11 }, pinStatus === st ? (st === 'done' ? s.badgeDone : { backgroundColor: '#000000' }) : { backgroundColor: c.chip }]}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: pinStatus === st ? '#FFFFFF' : c.ink }}>{PIN_STATUS[st]}</Text>
              </Press>
            ))}
          </View>
          <Btn label="추가하기" small onPress={addPinNow} style={{ marginTop: 8 }} />
        </View>
      </Glass>
      <Text style={{ textAlign: 'center', color: c.muted2, fontSize: 12, marginTop: 10, lineHeight: 17 }}>우측 위 + / − 버튼으로 확대·축소하고, 확대 후 지역 이름이 보여요</Text>

      {/* 색깔 선택 */}
      <Sheet visible={sheet === 'color'} onClose={() => setSheet(null)} title="지도 색깔">
        <Text style={{ fontSize: 12, color: c.muted2, marginBottom: 8 }}>색칠한 지역의 색을 고를 수 있어요.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {MAP_COLORS.map((col) => (
            <Swatch key={col} color={col} size={36} selected={mapColor === col} onPress={() => { setMapColor(col); setSheet(null); toast('지도 색깔을 바꿨어요'); }} />
          ))}
        </View>
      </Sheet>

      {/* 색칠한 지역 목록 */}
      <Sheet visible={sheet === 'visited'} onClose={() => setSheet(null)} title={`색칠한 지역 ${visitedCount}곳`}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {KOREA_MUNI.filter((m) => visited[m.id]).map((m) => (
            <Press key={m.id} onPress={() => toggleVisited(m.id)} style={{ paddingHorizontal: 10, height: 28, borderRadius: 14, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: c.ink }}>{m.prov === m.name ? m.name : `${m.prov} ${m.name}`}</Text>
              <Ionicons name="close" size={11} color={c.muted} />
            </Press>
          ))}
          {visitedCount === 0 ? <Empty text="아직 색칠한 지역이 없어요" /> : null}
        </View>
      </Sheet>

      {/* 핀 목록 시트 */}
      <Sheet visible={sheet === 'pinlist'} onClose={() => setSheet(null)} title={`저장한 핀 ${pins.length}개`}>
        {pins.map((p) => (
          <View key={p.id} style={s.pinRow}>
            <View style={s.pinDot} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14.5, fontWeight: '700', color: c.ink }}>{p.name}</Text>
              <Text style={{ fontSize: 12, color: c.muted2 }}>{p.region || '지역 미지정'}</Text>
            </View>
            <Press onPress={() => cyclePinStatus(p.id)} style={[s.badge, p.status === 'done' ? s.badgeDone : (c.scheme === 'dark' ? { backgroundColor: 'rgba(255,255,255,0.1)' } : s.badgeWant)]}>
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: p.status === 'done' ? '#FFFFFF' : c.ink }}>{PIN_STATUS[p.status]}</Text>
            </Press>
          </View>
        ))}
      </Sheet>
    </View>
  );
}

function MapBtn({ label, onPress, small }) {
  return (
    <Press onPress={onPress} style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.14)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
      <Text style={{ fontSize: small ? 13 : 16, fontWeight: '800', color: '#000000', lineHeight: small ? 16 : 19 }}>{label}</Text>
    </Press>
  );
}

/* ============================================================
   달력
   ============================================================ */
function CalendarView() {
  const c = useTheme();
  const app = useApp();
  const { events, addEvent, deleteEvent, toast } = app;
  const { width } = useWindowDimensions();
  const now = new Date();
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  const [sel, setSel] = useState(todayStr());
  const [evText, setEvText] = useState('');

  const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const startWd = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const today = todayStr();
  const cellW = (Math.min(width, 480) - 28 - 24 - 24 - 12) / 7; // 카드 패딩·gap 보정

  const cells = [];
  for (let i = 0; i < startWd; i++) cells.push(<View key={`d${i}`} style={{ width: cellW, height: 66 }} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const wd = (startWd + d - 1) % 7;
    const evs = events[date] || [];
    const isToday = date === today;
    const isSel = date === sel;
    const dark = c.scheme === 'dark';
    cells.push(
      <Press
        key={date}
        onPress={() => setSel(date)}
        style={{
          width: cellW, height: 66, borderRadius: 14, paddingTop: 5, paddingBottom: 4, paddingHorizontal: 3,
          backgroundColor: isSel ? (dark ? '#FFFFFF' : '#000000') : (dark ? 'rgba(44,44,46,0.55)' : 'rgba(255,255,255,0.64)'),
          borderWidth: isToday && !isSel ? 1.8 : (dark ? 1 : 0), borderColor: isToday ? (dark ? '#FFFFFF' : (isSel ? '#FFFFFF' : '#000000')) : 'transparent',
          overflow: 'hidden',
        }}
      >
        <Text style={{ textAlign: 'center', fontSize: 12.5, fontWeight: '800', lineHeight: 14, color: isSel ? (dark ? '#000000' : '#FFFFFF') : wd === 0 ? '#D0453A' : wd === 6 ? '#2F6FD0' : c.ink }}>{d}</Text>
        {evs.slice(0, 2).map((e, i) => (
          <Text key={i} numberOfLines={1} style={{ fontSize: 9.5, fontWeight: '700', lineHeight: 12, paddingHorizontal: 4, paddingVertical: 2, borderRadius: 5, marginTop: 2, backgroundColor: isSel ? 'rgba(255,255,255,0.22)' : (dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.07)'), color: isSel ? (dark ? '#000' : '#FFF') : c.ink, overflow: 'hidden' }}>
            {cleanRegionText(e.title)}
          </Text>
        ))}
        {evs.length > 2 ? <Text style={{ fontSize: 9, fontWeight: '700', opacity: 0.65, textAlign: 'center' }}>+{evs.length - 2}</Text> : null}
      </Press>
    );
  }

  const selEvs = events[sel] || [];
  const addNow = () => {
    if (!evText.trim()) return;
    addEvent(sel, evText.trim());
    setEvText('');
    toast('일정을 추가했어요');
  };

  return (
    <View>
      <Glass intensity={22} style={{ borderRadius: 26, paddingTop: 16, paddingBottom: 16, paddingHorizontal: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 4 }}>
          <Text style={{ fontSize: 19, fontWeight: '900', color: c.ink, letterSpacing: -0.57 }}>{y}년 {m + 1}월</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Press onPress={() => { if (m === 0) { setY(y - 1); setM(11); } else setM(m - 1); }} style={[s.calNav, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)' }]}>
              <Ionicons name="chevron-back" size={18} color={c.ink} />
            </Press>
            <Press onPress={() => { if (m === 11) { setY(y + 1); setM(0); } else setM(m + 1); }} style={[s.calNav, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)' }]}>
              <Ionicons name="chevron-forward" size={18} color={c.ink} />
            </Press>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {['일', '월', '화', '수', '목', '금', '토'].map((w, i) => (
            <Text key={w} style={{ width: cellW, textAlign: 'center', fontSize: 11.5, fontWeight: '700', paddingVertical: 2, color: i === 0 ? '#D0453A' : i === 6 ? '#2F6FD0' : c.muted2 }}>{w}</Text>
          ))}
          {cells}
        </View>
      </Glass>

      <Card2 style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: c.ink, letterSpacing: -0.5 }}>{fmtKo(sel)}{sel === today ? ' · 오늘' : ''}</Text>
          <Text style={{ fontSize: 12, color: c.muted }}>{selEvs.length ? `${selEvs.length}개의 일정` : '일정 없음'}</Text>
        </View>
        <View style={{ marginTop: 10 }}>
          {selEvs.length ? selEvs.map((e) => (
            <View key={e.id} style={s.eventRow}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>•</Text>
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: c.ink }}>{cleanRegionText(e.title)}</Text>
              <Press onPress={() => deleteEvent(sel, e.id)} style={{ width: 26, height: 26, alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}>
                <Ionicons name="close" size={15} color={c.ink} />
              </Press>
            </View>
          )) : <Text style={{ fontSize: 12, color: c.muted2, lineHeight: 17 }}>이 날의 일정이 없어요.</Text>}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Field style={{ flex: 1, height: 42, fontSize: 14 }} value={evText} onChangeText={setEvText} placeholder="새 일정 (예: 저녁 데이트)" onSubmitEditing={addNow} />
            <Btn label="추가" small onPress={addNow} style={{ height: 42, flexShrink: 0 }} />
          </View>
        </View>
      </Card2>
    </View>
  );
}

/* ============================================================
   기록
   ============================================================ */
function RecordsView() {
  const c = useTheme();
  const app = useApp();
  const { recKorail, setRecKorail, recStay, recPosts, addRecPost, deleteRecPost, ticket, partnerTicket, toast } = app;
  const [filter, setFilter] = useState('all');
  const [customTabs, setCustomTabs] = useState([]);
  const [sheet, setSheet] = useState(null);
  const [draft, setDraft] = useState({ title: '', body: '', cat: 'etc', date: todayStr() });
  const [newTab, setNewTab] = useState('');

  const tabs = [{ key: 'all', label: '전체' }, { key: 'korail', label: '기차' }, { key: 'stay', label: '숙소' }, { key: 'etc', label: '기타' }, ...customTabs];

  const addPost = () => {
    if (!draft.title.trim()) { toast('제목을 입력해 주세요'); return; }
    addRecPost({ ...draft, title: draft.title.trim(), body: draft.body.trim() });
    setSheet(null);
    toast('기록을 등록했어요 📝');
  };

  const header = (title, onAdd) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2, marginBottom: 10, marginHorizontal: 2 }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: c.ink }}>{title}</Text>
      {onAdd ? <Btn label="＋ 추가" small onPress={onAdd} /> : null}
    </View>
  );

  let body = null;

  if (filter === 'all') {
    body = (
      <View>
        <Text style={[s.recSection, { color: c.ink }]}>기차 · 오늘 ~ D-3</Text>
        <Card2 style={{ marginBottom: 12 }}><Empty text="3일 이내 다가오는 기차 일정이 없어요." /></Card2>
        <Text style={[s.recSection, { color: c.ink }]}>숙소 · 오늘 ~ D-3</Text>
        <Card2 style={{ marginBottom: 12 }}><Empty text="3일 이내 다가오는 숙소 일정이 없어요." /></Card2>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, marginHorizontal: 2 }}>
          <Text style={[s.recSection2, { color: c.ink }]}>기타 · 오늘 ~ D-3</Text>
          <Btn label="＋ 추가" small kind="glass" onPress={() => { setDraft({ title: '', body: '', cat: 'etc', date: todayStr() }); setSheet('post'); }} />
        </View>
        <Card2 style={{ marginBottom: 12 }}><Empty text="3일 이내 다가오는 기타 기록이 없어요." /></Card2>
        <WeeklyReport />
      </View>
    );
  } else if (filter === 'korail') {
    const all = recKorail.slice();
    [{ id: 'home_me', who: 'me', ...ticket }, { id: 'home_partner', who: 'partner', ...partnerTicket }].forEach((x) => {
      if (!x || !x.dep) return;
      const dup = all.some((r) => r.date === x.date && r.dep === x.dep && r.depT === x.depT && (r.who === 'partner') === (x.who === 'partner'));
      if (!dup) all.push(x);
    });
    body = (
      <View>
        {header('🚆 기차표', null)}
        {all.map((t) => <KorailCard key={t.id} t={t} />)}
      </View>
    );
  } else if (filter === 'stay') {
    body = (
      <View>
        {header('🏨 숙소', null)}
        {recStay.map((st) => (
          <View key={st.id} style={[s.ktkTicket, { backgroundColor: c.scheme === 'dark' ? 'rgba(28,28,30,0.9)' : '#FFFFFF', borderColor: c.line2 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <View style={s.ktkWho}><Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>{st.who === 'partner' ? '상대' : '나'}</Text></View>
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: c.muted2 }}>{st.room}</Text>
            </View>
            <Text style={{ fontSize: 16, fontWeight: '800', color: c.ink }}>{st.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <View><Text style={{ fontSize: 17, fontWeight: '800', color: c.ink }}>체크인</Text><Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{fmtShort(st.checkIn)} {st.inTime}</Text></View>
              <View style={{ flex: 1, alignItems: 'center', marginHorizontal: 8 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted2 }}>{st.checkOut}</Text>
                <View style={{ width: '100%', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.18)', marginVertical: 4 }} />
                <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted2 }}>→</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}><Text style={{ fontSize: 17, fontWeight: '800', color: c.ink }}>체크아웃</Text><Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{fmtShort(st.checkOut)} {st.outTime}</Text></View>
            </View>
          </View>
        ))}
      </View>
    );
  } else {
    const isCustom = customTabs.some((t) => t.key === filter);
    const cat = isCustom ? filter : 'etc';
    const posts = recPosts.filter((p) => p.cat === cat);
    const label = isCustom ? customTabs.find((t) => t.key === filter).label : '기타 티켓';
    body = (
      <View>
        {header(label, () => { setDraft({ title: '', body: '', cat, date: todayStr() }); setSheet('post'); })}
        {posts.length ? posts.map((p) => (
          <View key={p.id} style={{ backgroundColor: c.scheme === 'dark' ? 'rgba(28,28,30,0.9)' : '#FFFFFF', borderWidth: 1, borderColor: c.line2, borderRadius: 18, padding: 12, paddingHorizontal: 14, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={s.ktkWho}><Text style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>{p.cat === 'korail' ? '기차' : p.cat === 'stay' ? '숙소' : '기타'}</Text></View>
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#48484A' }}>{p.date || ''}</Text>
            </View>
            <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink, marginTop: 6 }}>{p.title}</Text>
            {p.body ? <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 4, lineHeight: 18 }}>{p.body}</Text> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 6, marginTop: 8, borderTopWidth: 1, borderTopColor: c.line, paddingTop: 7 }}>
              <Btn label="삭제" xs kind="glass" onPress={() => deleteRecPost(p.id)} />
            </View>
          </View>
        )) : <Card2><Empty text="이 분류에는 아직 기록이 없어요." /></Card2>}
      </View>
    );
  }

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
        {tabs.map((t) => <Chip key={t.key} label={t.label} on={filter === t.key} onPress={() => setFilter(t.key)} />)}
        <Chip label="＋ 탭 추가" ghost onPress={() => setSheet('tab')} />
      </ScrollView>
      {body}

      <Sheet visible={sheet === 'post'} onClose={() => setSheet(null)} title="기록 추가">
        <Text style={s.lbl}>날짜</Text>
        <Field value={draft.date} onChangeText={(v) => setDraft((d) => ({ ...d, date: v }))} placeholder="2026-12-17" />
        <Text style={s.lbl}>제목</Text>
        <Field value={draft.title} onChangeText={(v) => setDraft((d) => ({ ...d, title: v }))} placeholder="예: 케이크 픽업 / 렌터카 예약" />
        <Text style={s.lbl}>내용</Text>
        <Field multiline value={draft.body} onChangeText={(v) => setDraft((d) => ({ ...d, body: v }))} placeholder="예약 내역이나 메모를 적어 주세요" />
        <Btn label="등록하기" onPress={addPost} style={{ marginTop: 14 }} />
      </Sheet>

      <Sheet visible={sheet === 'tab'} onClose={() => setSheet(null)} title="탭 추가">
        <Text style={s.lbl}>새 분류 이름</Text>
        <Field value={newTab} onChangeText={setNewTab} placeholder="예: 케이크 · 렌터카" />
        <Btn label="탭 추가하기" onPress={() => {
          if (!newTab.trim()) { toast('이름을 입력해 주세요'); return; }
          setCustomTabs((prev) => [...prev, { key: uid('ct'), label: newTab.trim() }]);
          setNewTab(''); setSheet(null); toast('탭을 추가했어요');
        }} style={{ marginTop: 14 }} />
      </Sheet>
    </View>
  );
}

function KorailCard({ t }) {
  const c = useTheme();
  const isMe = t.who !== 'partner';
  return (
    <View style={{ backgroundColor: isMe ? (c.scheme === 'dark' ? 'rgba(28,28,30,0.9)' : '#FFFFFF') : (c.scheme === 'dark' ? 'rgba(44,44,46,0.75)' : '#FAFAFA'), borderWidth: 1, borderColor: c.line2, borderRadius: 18, padding: 12, paddingHorizontal: 14, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <View style={[s.ktkWho, !isMe ? { backgroundColor: '#E5E5EA' } : null]}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: isMe ? '#FFFFFF' : '#111111' }}>{isMe ? '나' : '상대'}</Text>
        </View>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: c.muted2 }}>{t.train} {t.trainNo || ''}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 4, paddingBottom: 8 }}>
        <View style={{ alignItems: 'center', minWidth: 64 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: c.ink, lineHeight: 20 }}>{t.dep}</Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{t.depT}</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted2 }}>{fmtKo(t.date)}</Text>
          <View style={{ width: '100%', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.18)', marginVertical: 4 }} />
          <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted2 }}>→</Text>
        </View>
        <View style={{ alignItems: 'center', minWidth: 64 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: c.ink, lineHeight: 20 }}>{t.arr}</Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{t.arrT}</Text>
        </View>
      </View>
      <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.12)', paddingTop: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 11.5, color: c.muted2 }}>좌석/메모: {t.seat || '-'}</Text>
      </View>
    </View>
  );
}

function WeeklyReport() {
  const c = useTheme();
  return (
    <LinearGradient colors={['#FFF5F8', '#F6F2FF', '#EEF6FB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, paddingVertical: 20, paddingHorizontal: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', shadowColor: '#7869A0', shadowOpacity: 0.10, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } }}>
      <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.85)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', marginBottom: 8 }}>
        <Text style={{ fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6, color: '#7C5DFA' }}>✨ WEEKLY REPORT</Text>
      </View>
      <Text style={{ fontSize: 21, fontWeight: '900', letterSpacing: -0.63, color: '#111111' }}>우리 커플은~</Text>
      <Text style={{ color: '#6E6E73', fontSize: 12.5, marginTop: 4, lineHeight: 17.5 }}>이번 주 대화 리포트 · 둘 다 동의해야 집계돼요 (미리보기)</Text>
      <View style={{ alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.72)' }}>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#48484A' }}>12.14 ~ 12.20</Text>
      </View>
      <ReportBlock title="① 가장 많이 쓴 단어 TOP 5">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {WEEKLY_REPORT.words.map((w, i) => (
            <View key={w[0]} style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 99, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: 'rgba(124,93,250,0.14)' }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#1C1C1E' }}><Text style={{ fontWeight: '900', color: '#7C5DFA' }}>{i + 1}</Text> {w[0]} <Text style={{ opacity: 0.55 }}>{w[1]}</Text></Text>
            </View>
          ))}
        </View>
      </ReportBlock>
      <ReportBlock title="② 말버릇 1위 비교"><Text style={s.rpLine}>{WEEKLY_REPORT.habits}</Text></ReportBlock>
      <ReportBlock title="③ 애정 · 우정 키워드 & 이모지 & 탭백"><Text style={s.rpLine}>{WEEKLY_REPORT.affection}</Text></ReportBlock>
      <ReportBlock title="④ 대화 하이라이트"><Text style={s.rpLine}>{WEEKLY_REPORT.highlight}</Text></ReportBlock>
    </LinearGradient>
  );
}
function ReportBlock({ title, children }) {
  return (
    <View style={{ marginTop: 10, paddingVertical: 12, paddingHorizontal: 13, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.76)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.92)' }}>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#7C5DFA', letterSpacing: 0.1 }}>{title}</Text>
      {children}
    </View>
  );
}

/* ============================================================
   공유
   ============================================================ */
function ShareView() {
  const c = useTheme();
  const app = useApp();
  const { shares, addShare, updateShare, deleteShares, toast } = app;
  const [filter, setFilter] = useState('all');
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ kind: 'memo', title: '', sub: '', url: '' });

  const list = shares.filter((s) => filter === 'all' || s.kind === filter);

  const openAdd = () => { setEditing(null); setDraft({ kind: 'memo', title: '', sub: '', url: '' }); setSheet('kind'); };
  const openEdit = (item) => {
    setEditing(item);
    setDraft({ kind: item.kind, title: item.title || '', sub: item.sub || '', url: item.url || '' });
    setSheet('form');
  };
  const save = () => {
    if (!draft.title.trim()) { toast('제목을 입력해 주세요'); return; }
    if (editing) updateShare(editing.id, { ...draft, title: draft.title.trim(), sub: draft.sub.trim(), url: draft.url.trim() });
    else addShare({ ...draft, title: draft.title.trim(), sub: draft.sub.trim(), url: draft.url.trim() });
    setSheet(null);
    toast(editing ? '수정했어요' : '공유를 추가했어요');
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ flex: 1 }}>
          {[['all', '전체'], ['memo', '메모'], ['link', '링크']].map(([k, l]) => (
            <Chip key={k} label={l} on={filter === k} onPress={() => setFilter(k)} />
          ))}
        </ScrollView>
        <Chip label="＋ 추가" onPress={openAdd} />
      </View>

      {list.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
          {list.map((item) => item.kind === 'memo' ? (
            <Press key={item.id} onPress={() => openEdit(item)} onLongPress={() => setSheet(null)} style={{ width: '48.3%' }}>
              <View style={{
                minHeight: 208, paddingTop: 14, paddingHorizontal: 14, paddingBottom: 16, borderRadius: 20, borderTopRightRadius: 6,
                backgroundColor: c.scheme === 'dark' ? '#1C1C1E' : '#FFFFFF', borderWidth: 1, borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.09)',
                shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 11, shadowOffset: { width: 0, height: 8 }, overflow: 'hidden',
              }}>
                {/* 접힌 모서리 */}
                <View style={{ position: 'absolute', top: 0, right: 0, width: 16, height: 16, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)', borderBottomLeftRadius: 5 }} />
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)' }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: c.ink }}>📝 메모</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: -0.37, lineHeight: 22, color: c.ink }}>{item.title}</Text>
                {item.sub ? <Text style={{ fontSize: 13, color: c.scheme === 'dark' ? '#E5E5EA' : '#2C2C2E', lineHeight: 22, marginTop: 6 }} numberOfLines={5}>{item.sub}</Text> : null}
              </View>
            </Press>
          ) : (
            <Press key={item.id} onPress={() => openEdit(item)} style={{ width: '48.3%' }}>
              <Glass intensity={20} style={{ minHeight: 208, padding: 14, borderRadius: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)', borderWidth: 1, borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 19 }}>🔗</Text>
                  </View>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.07)' }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: c.ink }}>링크</Text>
                  </View>
                </View>
                <View style={{ marginTop: 10, marginBottom: 'auto', flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: -0.37, lineHeight: 19.5, color: c.ink }} numberOfLines={2}>{item.title}</Text>
                  {item.url ? (
                    <Text style={{ marginTop: 6, fontSize: 12, lineHeight: 16, color: c.scheme === 'dark' ? '#64D2FF' : '#007AFF', textDecorationLine: 'underline' }} numberOfLines={3}>{item.url}</Text>
                  ) : (
                    <Text style={{ marginTop: 5, fontSize: 12, lineHeight: 16, color: c.muted2 }} numberOfLines={3}>{cleanRegionText(item.sub) || '주소 없음'}</Text>
                  )}
                </View>
              </Glass>
            </Press>
          ))}
        </View>
      ) : <Empty text={`아직 공유된 ${filter === 'memo' ? '메모' : filter === 'link' ? '링크' : '내용'}이 없어요`} />}

      {/* 추가 종류 */}
      <Sheet visible={sheet === 'kind'} onClose={() => setSheet(null)} title="공유 추가">
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <Press onPress={() => { setDraft({ kind: 'memo', title: '', sub: '', url: '' }); setSheet('form'); }} style={[s.optTile, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)', borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.95)' }]}>
            <Text style={{ fontSize: 27 }}>📝</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: c.ink }}>메모</Text>
          </Press>
          <Press onPress={() => { setDraft({ kind: 'link', title: '', sub: '', url: '' }); setSheet('form'); }} style={[s.optTile, { backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)', borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.95)' }]}>
            <Text style={{ fontSize: 27 }}>🔗</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: c.ink }}>장소 링크</Text>
          </Press>
        </View>
      </Sheet>

      {/* 추가/수정 폼 */}
      <Sheet visible={sheet === 'form'} onClose={() => setSheet(null)} title={editing ? '공유 수정' : (draft.kind === 'memo' ? '메모 추가' : '장소 링크 추가')}>
        <Text style={[s.lbl, { color: c.muted2 }]}>제목</Text>
        <Field value={draft.title} onChangeText={(v) => setDraft((d) => ({ ...d, title: v }))} placeholder={draft.kind === 'memo' ? '예: 포항 가면 꼭 먹을 것' : '예: 포항 스페이스워크'} />
        {draft.kind === 'link' ? (
          <>
            <Text style={[s.lbl, { color: c.muted2 }]}>링크 주소</Text>
            <Field value={draft.url} onChangeText={(v) => setDraft((d) => ({ ...d, url: v }))} placeholder="https://..." autoCapitalize="none" />
            <Text style={[s.lbl, { color: c.muted2 }]}>지역/메모</Text>
            <Field value={draft.sub} onChangeText={(v) => setDraft((d) => ({ ...d, sub: v }))} placeholder="예: 경북 포항시 북구 · 다녀옴" />
          </>
        ) : (
          <>
            <Text style={[s.lbl, { color: c.muted2 }]}>내용</Text>
            <Field multiline value={draft.sub} onChangeText={(v) => setDraft((d) => ({ ...d, sub: v }))} placeholder="메모 내용을 적어 주세요" />
          </>
        )}
        <Btn label={editing ? '저장' : '추가하기'} onPress={save} style={{ marginTop: 14 }} />
        {editing ? (
          <Btn label="삭제" kind="danger" onPress={() => { deleteShares([editing.id]); setSheet(null); toast('삭제했어요'); }} style={{ marginTop: 8 }} />
        ) : null}
      </Sheet>
    </View>
  );
}

function Card2({ style, children }) {
  const c = useTheme();
  return (
    <View style={[{
      backgroundColor: c.scheme === 'dark' ? c.cardDark : 'rgba(255,255,255,0.45)',
      borderColor: c.scheme === 'dark' ? c.cardDarkBorder : 'rgba(255,255,255,0.58)',
      borderWidth: 1, borderRadius: 24, padding: 18,
      shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    }, style]}>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  statChip: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 12 },
  addBox: { marginTop: 12, padding: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  pinRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.07)' },
  pinDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#000000' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 11 },
  badgeDone: { backgroundColor: '#000000' },
  badgeWant: { backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' },
  calNav: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  recSection: { fontSize: 15, fontWeight: '700', color: '#000000', marginTop: 4, marginBottom: 8, marginHorizontal: 2 },
  recSection2: { fontSize: 15, fontWeight: '700', color: '#000000' },
  rpLine: { fontSize: 13.5, marginTop: 6, color: '#2C2C2E', fontWeight: '600', lineHeight: 19.6 },
  ktkTicket: { borderRadius: 18, padding: 12, paddingHorizontal: 14, marginBottom: 8, borderWidth: 1 },
  ktkWho: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: '#111111' },
  optTile: { flex: 1, flexDirection: 'column', alignItems: 'center', gap: 5, paddingVertical: 15, paddingHorizontal: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 7, shadowOffset: { width: 0, height: 4 } },
  lbl: { fontSize: 12.5, fontWeight: '700', marginTop: 12, marginBottom: 6 },
});
