import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Linking, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp, useTheme, upcomingMilestones } from '../store';
import { Glass, Press, Seg, Sheet, Btn, Field, Card, Toggle } from '../ui';
import {
  PIN_LABEL, MOODS, QUESTIONS, COUPONS, RECORD_KORAIL, RECORD_STAY, RECORD_ETC,
} from '../data';

const MAP_H = 130;
const MAP_TILES = [
  { id: 'gyeonggi', name: '경기', x: 8, y: 10, w: 36, h: 36 },
  { id: 'gangwon', name: '강원', x: 46, y: 2, w: 52, h: 40 },
  { id: 'seoul', name: '서울', x: 18, y: 19, w: 16, h: 12 },
  { id: 'chungbuk', name: '충북', x: 40, y: 46, w: 28, h: 26 },
  { id: 'chungnam', name: '충남', x: 8, y: 48, w: 30, h: 28 },
  { id: 'gyeongbuk', name: '경북', x: 70, y: 44, w: 28, h: 30 },
  { id: 'jeonbuk', name: '전북', x: 22, y: 76, w: 30, h: 16 },
  { id: 'gyeongnam', name: '경남', x: 54, y: 78, w: 30, h: 28 },
  { id: 'jeonnam', name: '전남', x: 12, y: 94, w: 40, h: 26 },
  { id: 'jeju', name: '제주', x: 34, y: 121, w: 36, h: 8 },
];
import { todayStr, pad2, fmtKo, fmtShort, diffDays, weekday } from '../utils';

const SEGS = [
  { key: 'share', label: '공유' },
  { key: 'map', label: '지도' },
  { key: 'cal', label: '달력' },
  { key: 'records', label: '기록' },
];

export default function SpaceScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [seg, setSeg] = useState('share');
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 28, fontWeight: '900', letterSpacing: -1.1, color: c.ink, marginLeft: 2, marginBottom: 10 }}>
          우리 공간
        </Text>
        <Seg options={SEGS} value={seg} onChange={setSeg} />
      </View>
      <View style={{ flex: 1 }}>
        {seg === 'share' && <ShareView />}
        {seg === 'map' && <MapView />}
        {seg === 'cal' && <CalendarView />}
        {seg === 'records' && <RecordsView />}
      </View>
    </View>
  );
}

/* =========================================================
   공유 · 전체 / 기차 / 링크 / 메모
   ========================================================= */
function ShareView() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { shares, toggleShareCheck, addShare, toast, demo } = useApp();
  const [filter, setFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [kind, setKind] = useState('memo');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const filters = [
    { key: 'all', label: '전체' }, { key: 'ticket', label: '기차' },
    { key: 'link', label: '링크' }, { key: 'memo', label: '메모' },
  ];
  const list = shares.filter((s) => filter === 'all' || s.kind === filter);

  const submit = () => {
    const t = title.trim();
    if (!t) { toast('제목을 입력해 주세요'); return; }
    if (kind === 'link') {
      const b = body.trim() || 'https://';
      addShare({ kind: 'link', title: t, url: b, sub: '함께 저장한 링크' });
    } else {
      addShare({ kind: 'memo', title: t, body: body.trim() });
    }
    setAddOpen(false); setTitle(''); setBody('');
    toast('우리 공간에 추가했어요');
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: insets.bottom + 110, paddingTop: 6 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
            {filters.map((f) => {
              const on = f.key === filter;
              return (
                <Press
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  style={{
                    paddingHorizontal: 13, height: 34, borderRadius: 17, justifyContent: 'center',
                    backgroundColor: on ? c.accent : c.chip, marginRight: 7,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '800', color: on ? c.onAccent : c.ink }}>{f.label}</Text>
                </Press>
              );
            })}
          </ScrollView>
          <Press
            onPress={() => { setAddOpen(true); }}
            style={{ paddingHorizontal: 13, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: c.chip }}
          >
            <Text style={{ fontSize: 13, fontWeight: '800', color: c.ink }}>+ 추가</Text>
          </Press>
        </View>

        {(!demo || list.length === 0) && (
          <Card style={{ alignItems: 'center', paddingVertical: 30, marginTop: 8 }}>
            <Ionicons name="bookmark-outline" size={26} color={c.muted} />
            <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, marginTop: 8 }}>
              {demo ? '이 종류의 기록이 없어요' : '첫 기록을 남겨 보세요'}
            </Text>
            <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 4, textAlign: 'center', lineHeight: 18 }}>
              기차표 · 링크 · 메모를 둘이 함께 모아 두는 곳이에요.
            </Text>
          </Card>
        )}

        {demo && list.map((s) => (
          <ShareItem key={s.id} item={s} onCheck={(i) => toggleShareCheck(s.id, i)} />
        ))}
      </ScrollView>

      <Sheet visible={addOpen} onClose={() => setAddOpen(false)} title="우리 공간에 추가">
        <Seg
          options={[{ key: 'memo', label: '메모' }, { key: 'link', label: '링크' }]}
          value={kind}
          onChange={setKind}
          style={{ marginBottom: 12 }}
        />
        <Field value={title} onChangeText={setTitle} placeholder="제목" style={{ marginBottom: 10 }} />
        <Field
          value={body}
          onChangeText={setBody}
          placeholder={kind === 'link' ? 'https://...' : '내용을 적어 주세요'}
          multiline={kind === 'memo'}
          autoCapitalize="none"
          style={kind === 'memo' ? { minHeight: 90, textAlignVertical: 'top' } : null}
        />
        <Btn label="추가하기" onPress={submit} style={{ marginTop: 12 }} />
      </Sheet>
    </View>
  );
}

function ShareItem({ item, onCheck }) {
  const c = useTheme();
  const kindMeta = {
    ticket: { icon: 'train-outline', label: '기차', color: '#000000' },
    link: { icon: 'link-outline', label: '링크', color: '#000000' },
    memo: { icon: 'document-text-outline', label: '메모', color: '#000000' },
  }[item.kind];

  if (item.kind === 'memo') {
    return (
      <Card style={{ marginTop: 10, borderRadius: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: c.ink, backgroundColor: c.chip, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, overflow: 'hidden' }}>메모</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name={kindMeta.icon} size={16} color={c.muted} />
        </View>
        <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, letterSpacing: -0.4 }}>{item.title}</Text>
        {item.body ? (
          <Text style={{ fontSize: 13.5, color: c.ink3, lineHeight: 21, marginTop: 6 }}>{item.body}</Text>
        ) : null}
        {item.checklist ? (
          <View style={{ marginTop: 8 }}>
            {item.checklist.map((chk, i) => {
              const on = item.checked && item.checked[i];
              return (
                <Press
                  key={i}
                  onPress={() => onCheck(i)}
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: i === item.checklist.length - 1 ? 0 : 1, borderBottomColor: c.line }}
                >
                  <View
                    style={{
                      width: 22, height: 22, borderRadius: 8, borderWidth: 1.6, marginRight: 10,
                      borderColor: on ? c.accent : c.line2, backgroundColor: on ? c.accent : 'transparent',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {on ? <Ionicons name="checkmark" size={14} color={c.onAccent} /> : null}
                  </View>
                  <Text style={{ fontSize: 14.5, fontWeight: '600', color: on ? c.muted : c.ink, textDecorationLine: on ? 'line-through' : 'none' }}>
                    {chk}
                  </Text>
                </Press>
              );
            })}
          </View>
        ) : null}
      </Card>
    );
  }

  if (item.kind === 'link') {
    return (
      <Press
        onPress={() => {
          const url = item.url && item.url.startsWith('http') ? item.url : null;
          if (url) Linking.openURL(url).catch(() => {});
        }}
        style={{
          marginTop: 10, borderRadius: 22, padding: 15, backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
            <Ionicons name="link-outline" size={19} color={c.ink} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, letterSpacing: -0.4 }}>{item.title}</Text>
            {item.sub ? <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 2 }}>{item.sub}</Text> : null}
          </View>
          <Text style={{ fontSize: 11, fontWeight: '800', color: c.ink, backgroundColor: c.chip, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9, overflow: 'hidden' }}>링크</Text>
        </View>
        <Text style={{ fontSize: 12.5, color: '#0A84FF', textDecorationLine: 'underline', marginTop: 10 }} numberOfLines={1}>{item.url}</Text>
      </Press>
    );
  }

  // ticket
  return (
    <Card style={{ marginTop: 10, borderRadius: 22 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
          <Ionicons name="train-outline" size={19} color="#fff" />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, letterSpacing: -0.4 }}>{item.title}</Text>
          <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 2 }}>{item.sub}</Text>
        </View>
        {item.tag ? (
          <Text style={{ fontSize: 11, fontWeight: '800', color: c.ink, backgroundColor: c.chip, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9, overflow: 'hidden' }}>{item.tag}</Text>
        ) : null}
      </View>
    </Card>
  );
}

/* =========================================================
   지도 · 지역 색칠 + 핀 + 룰렛
   ========================================================= */
function MapView() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { visited, toggleRegion, pins, cyclePin, toast } = useApp();
  const [w, setW] = useState(320);
  const [roulette, setRoulette] = useState(null);

  const visitedCount = MAP_TILES.filter((r) => visited[r.id]).length;
  const h = Math.round(w * (MAP_H / 100));
  const mapBg = c.scheme === 'dark' ? '#141416' : '#FFFFFF';
  const fillOn = c.scheme === 'dark' ? '#FFFFFF' : '#111111';
  const labelOn = c.scheme === 'dark' ? '#111111' : '#FFFFFF';

  const roll = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch (e) { /* noop */ }
    setTimeout(() => {
      const p = pins[Math.floor(Math.random() * pins.length)];
      setRoulette(p);
    }, 350);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: insets.bottom + 110, paddingTop: 6 }} showsVerticalScrollIndicator={false}>
      <Card style={{ borderRadius: 26, padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={{ fontSize: 20, fontWeight: '900', letterSpacing: -0.7, color: c.ink }}>우리가 다녀온 곳</Text>
            <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 2 }}>지역을 눌러 색칠해 보세요</Text>
          </View>
          <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: c.chip }}>
            <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.ink }}>{visitedCount} / {MAP_TILES.length}곳</Text>
          </View>
        </View>

        <View
          onLayout={(e) => setW(Math.max(200, e.nativeEvent.layout.width - 2))}
          style={{ marginTop: 8, borderRadius: 20, overflow: 'hidden', backgroundColor: mapBg, borderWidth: 1, borderColor: c.line, height: h }}
        >
          {MAP_TILES.map((r) => {
            const on = !!visited[r.id];
            return (
              <Press
                key={r.id}
                onPress={() => { try { Haptics.selectionAsync(); } catch (e) { /* noop */ } toggleRegion(r.id); }}
                style={{
                  position: 'absolute',
                  left: `${r.x}%`,
                  top: `${(r.y / MAP_H) * 100}%`,
                  width: `${r.w}%`,
                  height: `${(r.h / MAP_H) * 100}%`,
                  backgroundColor: on ? fillOn : c.chip,
                  borderRadius: r.id === 'seoul' || r.id === 'jeju' ? 10 : 14,
                  borderWidth: 2,
                  borderColor: mapBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: r.id === 'seoul' || r.id === 'jeju' ? 10 : 13, fontWeight: '800', letterSpacing: -0.3, color: on ? labelOn : c.muted2 }}>
                  {r.name}
                </Text>
              </Press>
            );
          })}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 6, marginHorizontal: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', letterSpacing: -0.5, color: c.ink }}>데이트 핀</Text>
        <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.muted2, marginLeft: 6 }}>{pins.length}개</Text>
        <View style={{ flex: 1 }} />
        <Press
          onPress={roll}
          style={{ paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.onAccent }}>🎲 룰렛</Text>
        </Press>
      </View>
      <Card style={{ paddingVertical: 4, paddingHorizontal: 12 }}>
        {pins.map((p, i) => {
          const done = p.status === 'done';
          const planned = p.status === 'planned';
          return (
            <Press
              key={p.id}
              onPress={() => { cyclePin(p.id); toast(`${p.name} → ${PIN_LABEL[p.status === 'want' ? 'planned' : p.status === 'planned' ? 'done' : 'want']}`); }}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: i === pins.length - 1 ? 0 : 1, borderBottomColor: c.line }}
            >
              <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: done ? c.ink : c.line2, marginRight: 10 }} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 14.5, fontWeight: '700', color: c.ink }}>{p.name}</Text>
                <Text style={{ fontSize: 12, color: c.muted2, marginTop: 1 }}>{p.region}{p.date ? ` · ${p.date}` : ''}</Text>
              </View>
              <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 11, backgroundColor: done ? c.accent : c.chip, borderWidth: planned ? 1 : 0, borderColor: c.line2 }}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: done ? c.onAccent : c.ink }}>{PIN_LABEL[p.status]}</Text>
              </View>
            </Press>
          );
        })}
      </Card>
      <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 8, marginHorizontal: 6 }}>
        핀을 누르면 가고 싶음 → 갈 예정 → 다녀옴 순서로 바뀌어요.
      </Text>

      <Sheet visible={!!roulette} onClose={() => setRoulette(null)} title="오늘의 데이트 룰렛 🎲">
        {roulette ? (
          <View style={{ alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: c.muted2 }}>오늘의 데이트는…</Text>
            <Text style={{ fontSize: 24, fontWeight: '900', color: c.ink, marginTop: 6, letterSpacing: -0.7, textAlign: 'center' }}>{roulette.name}</Text>
            <Text style={{ fontSize: 13, color: c.muted2, marginTop: 4 }}>{roulette.region}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 18, width: '100%' }}>
              <Btn label="다시 돌리기" kind="ghost" onPress={() => { setRoulette(null); roll(); }} style={{ flex: 1 }} />
              <Btn label="좋아!" onPress={() => setRoulette(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}
      </Sheet>
    </ScrollView>
  );
}

/* =========================================================
   달력 · 일정 + 감정 날씨 + 기념일
   ========================================================= */
function CalendarView() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { events, moods, setMood, addEvent, couple, demo, toast } = useApp();
  const today = todayStr();
  const [ym, setYm] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [sel, setSel] = useState(today);
  const [w, setW] = useState(340);
  const [addOpen, setAddOpen] = useState(false);
  const [evLabel, setEvLabel] = useState('');

  const firstDow = new Date(ym.y, ym.m, 1).getDay();
  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const prevDays = new Date(ym.y, ym.m, 0).getDate();

  const cells = useMemo(() => {
    const out = [];
    for (let i = 0; i < 42; i++) {
      const dayIdx = i - firstDow + 1;
      if (dayIdx < 1) {
        const d = prevDays + dayIdx;
        const mm = ym.m === 0 ? 12 : ym.m;
        out.push({ day: d, dim: true, date: `${ym.m === 0 ? ym.y - 1 : ym.y}-${pad2(mm)}-${pad2(d)}` });
      } else if (dayIdx > daysInMonth) {
        const d = dayIdx - daysInMonth;
        const mm = ym.m === 11 ? 1 : ym.m + 2;
        out.push({ day: d, dim: true, date: `${ym.m === 11 ? ym.y + 1 : ym.y}-${pad2(mm)}-${pad2(d)}` });
      } else {
        out.push({ day: dayIdx, dim: false, date: `${ym.y}-${pad2(ym.m + 1)}-${pad2(dayIdx)}` });
      }
    }
    return out;
  }, [ym, firstDow, daysInMonth, prevDays]);

  const weeks = [];
  for (let i = 0; i < 42; i += 7) weeks.push(cells.slice(i, i + 7));

  const gap = 4;
  const cellW = Math.floor((w - gap * 6) / 7);

  const move = (delta) => {
    setYm((prev) => {
      let m = prev.m + delta, y = prev.y;
      if (m < 0) { m = 11; y -= 1; }
      if (m > 11) { m = 0; y += 1; }
      return { y, m };
    });
  };

  const selEvents = events[sel] || [];
  const upcoming = upcomingMilestones(couple.startDate, 3);

  const submitEvent = () => {
    const v = evLabel.trim();
    if (!v) { toast('일정 이름을 적어 주세요'); return; }
    addEvent(sel, v);
    setEvLabel('');
    setAddOpen(false);
    toast('일정을 추가했어요');
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: insets.bottom + 110, paddingTop: 6 }} showsVerticalScrollIndicator={false}>
      <Card style={{ borderRadius: 26, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <Text style={{ fontSize: 19, fontWeight: '900', letterSpacing: -0.5, color: c.ink, marginLeft: 4 }}>
            {ym.y}년 {ym.m + 1}월
          </Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Press onPress={() => move(-1)} style={[s.calNav, { backgroundColor: c.chip }]}>
              <Ionicons name="chevron-back" size={18} color={c.ink} />
            </Press>
            <Press onPress={() => move(1)} style={[s.calNav, { backgroundColor: c.chip }]}>
              <Ionicons name="chevron-forward" size={18} color={c.ink} />
            </Press>
          </View>
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
          {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
            <Text key={d} style={{ width: cellW, textAlign: 'center', fontSize: 11.5, fontWeight: '700', color: i === 0 ? c.red : i === 6 ? c.satBlue : c.muted2, marginHorizontal: gap / 2 }}>
              {d}
            </Text>
          ))}
        </View>

        <View onLayout={(e) => setW(Math.max(260, e.nativeEvent.layout.width))}>
          {weeks.map((wk, wi) => (
            <View key={wi} style={{ flexDirection: 'row', marginBottom: gap }}>
              {wk.map((cell) => {
                const isSel = cell.date === sel;
                const isToday = cell.date === today;
                const evs = events[cell.date] || [];
                const mood = moods[cell.date];
                const dow = new Date(cell.date + 'T00:00:00Z').getUTCDay();
                return (
                  <Press
                    key={cell.date}
                    onPress={() => { if (!cell.dim) { setSel(cell.date); } }}
                    style={{
                      width: cellW, height: 60, borderRadius: 12, marginHorizontal: gap / 2, paddingTop: 4, paddingHorizontal: 2,
                      backgroundColor: isSel ? c.accent : c.chip,
                      borderWidth: isToday && !isSel ? 1.5 : 0,
                      borderColor: c.ink,
                      opacity: cell.dim ? 0.25 : 1,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '800', color: isSel ? c.onAccent : dow === 0 ? c.red : dow === 6 ? c.satBlue : c.ink }}>
                      {cell.day}
                    </Text>
                    {mood ? <Text style={{ fontSize: 10, marginTop: 0 }}>{mood}</Text> : null}
                    {evs.slice(0, 1).map((ev, k) => (
                      <Text
                        key={k}
                        numberOfLines={1}
                        style={{
                          fontSize: 8, fontWeight: '700', marginTop: 1, paddingHorizontal: 3, paddingVertical: 1, borderRadius: 4,
                          backgroundColor: isSel ? 'rgba(255,255,255,0.22)' : c.card,
                          color: isSel ? c.onAccent : c.ink, width: cellW - 6, textAlign: 'center', overflow: 'hidden',
                        }}
                      >
                        {ev.label}
                      </Text>
                    ))}
                    {evs.length > 1 ? (
                      <Text style={{ fontSize: 8, fontWeight: '700', color: isSel ? c.onAccent : c.muted }}>+{evs.length - 1}</Text>
                    ) : null}
                  </Press>
                );
              })}
            </View>
          ))}
        </View>
      </Card>

      {/* 선택한 날 */}
      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 16, fontWeight: '900', letterSpacing: -0.4, color: c.ink }}>{fmtKo(sel)}</Text>
          <Press onPress={() => setAddOpen(true)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: c.chip }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: c.ink }}>+ 일정</Text>
          </Press>
        </View>
        {selEvents.length === 0 ? (
          <Text style={{ fontSize: 13, color: c.muted2, marginTop: 8 }}>이 날은 아직 일정이 없어요.</Text>
        ) : selEvents.map((ev, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: c.ink, marginRight: 8 }} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>{ev.label}</Text>
          </View>
        ))}

        <View style={{ marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.line }}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.muted2 }}>감정 날씨</Text>
          <View style={{ flexDirection: 'row', gap: 5, marginTop: 8 }}>
            {MOODS.map((m) => {
              const on = moods[sel] === m.emoji;
              return (
                <Press
                  key={m.id}
                  onPress={() => { setMood(sel, m.emoji); toast(`${fmtShort(sel)} 감정 날씨: ${m.label} ${m.emoji}`); }}
                  style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14, backgroundColor: on ? c.accent : c.chip }}
                >
                  <Text style={{ fontSize: 20 }}>{m.emoji}</Text>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: on ? c.onAccent : c.ink3, marginTop: 2 }}>{m.label}</Text>
                </Press>
              );
            })}
          </View>
        </View>
      </Card>

      {/* 다가오는 기념일 */}
      <Card style={{ marginTop: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '900', letterSpacing: -0.4, color: c.ink, marginBottom: 4 }}>다가오는 기념일</Text>
        {upcoming.map((m, i) => (
          <View key={m.label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.line }}>
            <View>
              <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink }}>{m.label}</Text>
              <Text style={{ fontSize: 12, color: c.muted2, marginTop: 1 }}>{fmtKo(m.date)}</Text>
            </View>
            <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink }}>{m.d === 0 ? '오늘!' : `D-${m.d}`}</Text>
          </View>
        ))}
      </Card>

      <Sheet visible={addOpen} onClose={() => setAddOpen(false)} title={`${fmtKo(sel)} 일정 추가`}>
        <Field value={evLabel} onChangeText={setEvLabel} placeholder="예) 영화 보기 🎬" maxLength={24} />
        <Btn label="추가하기" onPress={submitEvent} style={{ marginTop: 12 }} />
      </Sheet>
    </ScrollView>
  );
}

/* =========================================================
   기록 · 기차 / 숙소 / 기타 예약
   ========================================================= */
function RecordsView() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { demo, toast } = useApp();
  const [tab, setTab] = useState('train');

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: insets.bottom + 110, paddingTop: 6 }} showsVerticalScrollIndicator={false}>
      <Seg
        options={[{ key: 'train', label: '기차' }, { key: 'stay', label: '숙소' }, { key: 'etc', label: '기타' }]}
        value={tab}
        onChange={setTab}
        size="sm"
        style={{ marginBottom: 10 }}
      />

      {!demo ? (
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Ionicons name="ticket-outline" size={26} color={c.muted} />
          <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, marginTop: 8 }}>아직 예약 기록이 없어요</Text>
          <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 4 }}>기차·숙소·기타 예약을 모아 두면 여행 준비가 쉬워요.</Text>
        </Card>
      ) : null}

      {demo && tab === 'train' && RECORD_KORAIL.map((t) => (
        <View key={t.id} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.ink2, marginLeft: 4, marginBottom: 6 }}>
            {fmtKo(t.date)} {t.upcoming ? `· D-${diffDays(t.date, todayStr())}` : '· 다녀옴'}
          </Text>
          <View style={[s.tkt, { backgroundColor: c.card, borderColor: c.cardBorder, opacity: t.upcoming ? 1 : 0.72 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden', backgroundColor: t.who === 'me' ? '#111111' : c.chip, color: t.who === 'me' ? '#FFFFFF' : c.ink }}>
                {t.who === 'me' ? '하루' : '별'}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2 }}>{t.train}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}>
              <View style={{ alignItems: 'center', minWidth: 60 }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: c.ink }}>{t.dep}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{t.depT}</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'center', marginHorizontal: 8 }}>
                <Ionicons name="arrow-forward" size={16} color={c.muted} />
                <View style={{ width: '100%', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: c.line2, marginTop: 4 }} />
              </View>
              <View style={{ alignItems: 'center', minWidth: 60 }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: c.ink }}>{t.arr}</Text>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.muted2, marginTop: 2 }}>{t.arrT}</Text>
              </View>
            </View>
            <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: c.line, paddingTop: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11.5, color: c.muted2 }}>{fmtKo(t.date)}</Text>
              <Text style={{ fontSize: 11.5, color: c.muted2 }}>{t.train}</Text>
            </View>
          </View>
        </View>
      ))}

      {demo && tab === 'stay' && RECORD_STAY.map((h) => (
        <View key={h.id} style={[s.tkt, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden', backgroundColor: '#111111', color: '#FFFFFF' }}>
              숙소
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2 }}>{h.nights}박 {h.nights + 1}일</Text>
          </View>
          <Text style={{ fontSize: 18, fontWeight: '900', color: c.ink, marginTop: 10, letterSpacing: -0.4 }}>{h.name}</Text>
          <Text style={{ fontSize: 13, fontWeight: '600', color: c.muted2, marginTop: 2 }}>{h.room}</Text>
          <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: c.line, marginTop: 10, paddingTop: 9 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.ink3 }}>체크인</Text>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.ink }}>{h.checkIn}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.ink3 }}>체크아웃</Text>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: c.ink }}>{h.checkOut}</Text>
            </View>
          </View>
        </View>
      ))}

      {demo && tab === 'etc' && RECORD_ETC.map((e) => (
        <View key={e.id} style={[s.tkt, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden', backgroundColor: c.chip, color: c.ink }}>
              {e.who === 'me' ? '하루' : '별'}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: c.muted2 }}>{e.where}</Text>
          </View>
          <Text style={{ fontSize: 17, fontWeight: '900', color: c.ink, marginTop: 10, letterSpacing: -0.4 }}>{e.title}</Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: c.ink3, marginTop: 4 }}>{e.when}</Text>
          <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 4 }}>{e.memo}</Text>
        </View>
      ))}

      {/* 오늘의 질문 */}
      {demo ? (
        <Card style={{ marginTop: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2 }}>오늘의 질문</Text>
          <Text style={{ fontSize: 17, fontWeight: '900', letterSpacing: -0.4, color: c.ink, marginTop: 4 }}>{QUESTIONS[0].q}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 12, gap: 8 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#111111', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 12, fontWeight: '900', color: '#fff' }}>하</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: c.chip, borderRadius: 14, borderTopLeftRadius: 4, paddingHorizontal: 12, paddingVertical: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: c.muted2, marginBottom: 2 }}>하루</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>{QUESTIONS[0].mine}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 10, gap: 8 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#8E8E93', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 12, fontWeight: '900', color: '#fff' }}>별</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: c.chip, borderRadius: 14, borderTopLeftRadius: 4, paddingHorizontal: 12, paddingVertical: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: c.muted2, marginBottom: 2 }}>별</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>{QUESTIONS[0].partner}</Text>
            </View>
          </View>
        </Card>
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  calNav: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tkt: {
    borderRadius: 18, padding: 13, borderWidth: 1,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 2 },
  },
});
