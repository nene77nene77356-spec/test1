import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Image, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Btn, Field, Chip, Swatch, Toggle, Empty } from '../ui';
import { IMG, CHATS, CHAT_PRESETS, TILE_IMG } from '../data';
import { fmtKo, fmtShort } from '../utils';

const EMOJIS = ['❤️', '🩷', '😆', '😮', '😢', '👍'];

export default function ChatScreen({ onBack }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const {
    couple, chatStyle, updateChatStyle, resetChatStyle, messages, sendMessage, sendRawMessage,
    markMyRead, setReaction, deleteMessage, typing, toast, ticket,
  } = app;

  const dark = c.scheme === 'dark';
  const effBg = dark && chatStyle.bg === '#FFFFFF' ? '#000000' : chatStyle.bg;
  const effThemBubble = dark && chatStyle.themBubble === '#F2F2F7' ? '#2C2C2E' : chatStyle.themBubble;
  const effThemText = dark && chatStyle.themText === '#111111' ? '#F5F5F7' : chatStyle.themText;
  const effHeart = dark && chatStyle.readHeart === '#000000' ? '#FFFFFF' : chatStyle.readHeart;
  const hasPhoto = chatStyle.bgPhoto === 'custom';

  const [text, setText] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [drawerTab, setDrawerTab] = useState('collect');
  const [drawerFilter, setDrawerFilter] = useState('all');
  const [plusOpen, setPlusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const scrollRef = useRef(null);

  const cfg = CHATS.wooju;
  const all = useMemo(() => [...(cfg.archive || []), ...messages], [messages]);

  const visible = useMemo(() => {
    if (!searching || !query.trim()) return all;
    const q = query.trim().toLowerCase();
    return all.filter((m) => (m.text || m.title || '').toLowerCase().includes(q));
  }, [all, searching, query]);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current && scrollRef.current.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(t);
  }, [messages.length, typing]);

  const doSend = () => {
    const body = text.trim();
    if (!body) return;
    sendMessage(body, { replyTo: replyTo || undefined });
    setText('');
    setReplyTo(null);
  };

  /* 드로어 - 모아보기 */
  const photos = useMemo(() => {
    const out = [];
    all.forEach((m) => {
      if (m.kind === 'photo' && m.img) out.push({ id: m.id, img: m.img });
      else if (m.kind === 'photo_grid' && Array.isArray(m.imgs)) m.imgs.forEach((src, i) => out.push({ id: `${m.id}_${i}`, img: src }));
    });
    return out;
  }, [all]);
  const links = all.filter((m) => m.kind === 'link');

  const msgById = (id) => all.find((m) => m.id === id);

  return (
    <View style={{ flex: 1, backgroundColor: effBg }}>
      {/* 배경 사진 */}
      {hasPhoto ? (
        <>
          <Image source={IMG.chatBg} style={[StyleSheet.absoluteFill, chatStyle.bgPhotoMode === 'blur' ? { transform: [{ scale: 1.05 }] } : null]} blurRadius={chatStyle.bgPhotoMode === 'blur' ? 8 : 0} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: dark ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.28)' }]} />
        </>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingTop: insets.top + 60, paddingHorizontal: 14, paddingBottom: insets.bottom + 86 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scrollRef.current && scrollRef.current.scrollToEnd({ animated: false })}
          >
            {visible.map((m, i) => {
              const prev = visible[i - 1];
              const next = visible[i + 1];
              const within = (a, b) => a && b && Math.abs((Number(b.ts) || 0) - (Number(a.ts) || 0)) < 60;
              const first = !(prev && prev.from === m.from && within(prev, m));
              const last = !(next && next.from === m.from && within(m, next));
              return (
                <MessageRow
                  key={m.id}
                  m={m}
                  first={first}
                  last={last}
                  meAvatar={couple.me.avatar}
                  themAvatar={couple.partner.avatar}
                  bubbleColor={chatStyle.bubble}
                  textColor={chatStyle.text}
                  themBubble={effThemBubble}
                  themText={effThemText}
                  heartColor={effHeart}
                  dark={dark}
                  onLongPress={() => setSelected(m)}
                  replyMsg={m.replyTo ? msgById(m.replyTo) : null}
                />
              );
            })}
            {typing ? (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 4 }}>
                <View style={{ width: 32, marginRight: 8 }} />
                <View style={{ paddingVertical: 11, paddingHorizontal: 14, borderRadius: 22, backgroundColor: effThemBubble, borderWidth: 1, borderColor: 'rgba(0,0,0,0.07)', flexDirection: 'row', gap: 4 }}>
                  {[0, 1, 2].map((i) => <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#B3B3B8' }} />)}
                </View>
              </View>
            ) : null}
            {messages.length && messages[messages.length - 1].from === 'me' ? (
              <Text style={{ alignSelf: 'flex-end', color: '#8E8E93', fontSize: 12.5, fontWeight: '500', marginTop: 3, marginRight: 44 }}>전송됨</Text>
            ) : null}
          </ScrollView>

          {/* 하단 페이드 */}
          <LinearGradient
            colors={hasPhoto ? ['rgba(0,0,0,0)', dark ? 'rgba(0,0,0,0.86)' : 'rgba(255,255,255,0.86)'] : ['rgba(255,255,255,0)', effBg]}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: insets.bottom + 86 }}
            pointerEvents="none"
          />

          {/* 상단 헤더 */}
          <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, zIndex: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Press onPress={onBack} style={s.backPill}>
              <Glass intensity={26} style={s.backPill}>
                <Ionicons name="chevron-back" size={20} color={c.ink} />
              </Glass>
            </Press>
            <Glass intensity={26} style={{ height: 38, borderRadius: 19, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 }}>
              <Press onPress={() => setSearching((v) => !v)} style={s.toolBtn}>
                <Ionicons name="search" size={17} color={c.ink} />
              </Press>
              <View style={{ width: 1, height: 15, backgroundColor: dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)' }} />
              <Press onPress={() => setDrawer(true)} style={s.toolBtn}>
                <Ionicons name="ellipsis-horizontal" size={18} color={c.ink} />
              </Press>
            </Glass>
          </View>

          {searching ? (
            <Glass intensity={26} style={{ position: 'absolute', top: insets.top + 54, left: 14, right: 14, zIndex: 22, height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 8 }}>
              <TextInput value={query} onChangeText={setQuery} placeholder="대화 검색" placeholderTextColor={c.muted} style={{ flex: 1, fontSize: 15, color: c.ink, height: 36, padding: 0 }} autoFocus />
              <Press onPress={() => { setQuery(''); setSearching(false); }} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={15} color={c.ink} />
              </Press>
            </Glass>
          ) : null}

          {/* 답장 바 */}
          {replyTo ? (
            <Glass intensity={26} style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 70, zIndex: 26, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingLeft: 14, paddingRight: 10, borderRadius: 18 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: c.muted2 }}>↩ 답장</Text>
              <Text numberOfLines={1} style={{ flex: 1, fontSize: 13, fontWeight: '600', color: c.ink }}>{replyTo.text || '메시지'}</Text>
              <Press onPress={() => setReplyTo(null)} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={13} color={c.ink} />
              </Press>
            </Glass>
          ) : null}

          {/* 입력창 */}
          <View style={{ position: 'absolute', left: 10, right: 10, bottom: insets.bottom + 12, flexDirection: 'row', alignItems: 'flex-end', gap: 8, zIndex: 25 }}>
            <Press onPress={() => setPlusOpen(true)}>
              <Glass intensity={26} style={{ width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="add" size={26} color={c.ink} />
              </Glass>
            </Press>
            <Glass intensity={26} style={{ flex: 1, minHeight: 50, borderRadius: 25, flexDirection: 'row', alignItems: 'flex-end', paddingVertical: 6, paddingLeft: 16, paddingRight: 6, gap: 4 }}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="메시지 보내기"
                placeholderTextColor={dark ? '#8E8E93' : '#A6A6AB'}
                multiline
                maxLength={2000}
                style={{ flex: 1, fontSize: 16, lineHeight: 22, maxHeight: 104, paddingTop: 8, paddingBottom: 8, color: dark ? '#F5F5F7' : '#000000', textAlignVertical: 'center' }}
              />
              <Press onPress={doSend} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: dark ? '#FFFFFF' : '#000000', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-up" size={19} color={dark ? '#000000' : '#FFFFFF'} />
              </Press>
            </Glass>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ---------- + 시트 ---------- */}
      <Sheet visible={plusOpen} onClose={() => setPlusOpen(false)} title="보내기">
        <View style={{ gap: 8 }}>
          <Btn label="📷 사진 보내기 (포항 바다)" kind="glass" onPress={() => { sendRawMessage({ from: 'me', kind: 'photo', img: IMG.albumPohang, read: false }); setPlusOpen(false); }} />
          <Btn label="🚆 기차표 보내기" kind="glass" onPress={() => { sendRawMessage({ from: 'me', kind: 'ticket', ticket, read: false }); setPlusOpen(false); }} />
          <Btn label="🔗 장소 링크 보내기 (포항 스페이스워크)" kind="glass" onPress={() => { sendRawMessage({ from: 'me', kind: 'link', title: '포항 스페이스워크', url: 'https://www.spacewalk.or.kr', sub: '경북 포항시 북구', read: false }); setPlusOpen(false); }} />
        </View>
      </Sheet>

      {/* ---------- 메시지 길게 누르기 ---------- */}
      <Sheet visible={!!selected} onClose={() => setSelected(null)} title="메시지">
        {selected ? (
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
              {EMOJIS.map((e) => (
                <Press key={e} onPress={() => { setReaction(selected.id, e); setSelected(null); }} style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 21 }}>{e}</Text>
                </Press>
              ))}
            </View>
            <View style={{ height: 1, backgroundColor: c.line, marginVertical: 8 }} />
            <Btn label="↩ 답장하기" kind="glass" onPress={() => { setReplyTo(selected); setSelected(null); }} style={{ marginBottom: 8 }} />
            <Btn label={selected.from === 'me' ? '🗑️ 나에게서만 삭제' : '🗑️ 삭제'} kind="danger" onPress={() => { deleteMessage(selected.id); setSelected(null); toast('삭제했어요'); }} />
          </View>
        ) : null}
      </Sheet>

      {/* ---------- 채팅 서랍 ---------- */}
      <Sheet visible={drawer} onClose={() => setDrawer(false)} title="채팅 서랍" tall>
        <Glass style={{ borderRadius: 22, padding: 2, marginBottom: 10 }}>
          <View style={{ flexDirection: 'row', padding: 3, gap: 2 }}>
            {[['collect', '모아보기'], ['style', '채팅방 꾸미기']].map(([k, l]) => {
              const on = drawerTab === k;
              return (
                <Press key={k} onPress={() => setDrawerTab(k)} style={{ flex: 1, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (dark ? '#FFFFFF' : '#000000') : 'transparent' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: on ? (dark ? '#000000' : '#FFFFFF') : c.segText }}>{l}</Text>
                </Press>
              );
            })}
          </View>
        </Glass>

        {drawerTab === 'collect' ? (
          <View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
              {[['all', '전체'], ['photo', '사진'], ['link', '링크']].map(([k, l]) => (
                <Chip key={k} label={l} on={drawerFilter === k} onPress={() => setDrawerFilter(k)} />
              ))}
            </View>
            {(drawerFilter === 'all' || drawerFilter === 'photo') ? (
              photos.length ? (
                <View>
                  <Text style={[s.sectionTitle, { color: c.ink }]}>📷 사진 <Text style={{ fontSize: 12.5, color: c.muted2 }}>{photos.length}</Text></Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                    {photos.map((p) => (
                      <Image key={p.id} source={p.img} style={{ width: '48.5%', aspectRatio: 1, borderRadius: 18, backgroundColor: '#DDDDDD' }} />
                    ))}
                  </View>
                </View>
              ) : drawerFilter === 'photo' ? <Empty text="아직 주고받은 사진이 없어요." /> : null
            ) : null}
            {(drawerFilter === 'all' || drawerFilter === 'link') ? (
              links.length ? (
                <View>
                  <Text style={[s.sectionTitle, { color: c.ink }]}>🔗 링크 <Text style={{ fontSize: 12.5, color: c.muted2 }}>{links.length}</Text></Text>
                  {links.map((l) => (
                    <Glass key={l.id} style={{ borderRadius: 22, padding: 15, paddingHorizontal: 16, marginTop: 10, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="link" size={20} color={c.ink} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink }}>{l.title}</Text>
                        <Text style={{ fontSize: 13, color: c.muted2, marginTop: 2 }} numberOfLines={1}>{l.url || l.sub || ''}</Text>
                      </View>
                    </Glass>
                  ))}
                </View>
              ) : drawerFilter === 'link' ? <Empty text="주고받은 장소 링크가 없어요." /> : null
            ) : null}
          </View>
        ) : (
          <View>
            <Text style={{ fontSize: 12, color: c.muted2, lineHeight: 17, marginBottom: 4 }}>바꾸는 즉시 채팅방에 적용되고 자동으로 저장돼요.</Text>

            {/* 배경 */}
            <View style={[s.groupBox, { backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)', borderColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: c.ink }}>배경 사진 · 추천 단색</Text>
                <Text style={{ marginLeft: 'auto', fontSize: 12, fontWeight: '700', color: c.muted2 }}>{hasPhoto ? '내 사진' : chatStyle.bg === '#FFFFFF' ? '기본' : chatStyle.bg.toUpperCase()}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 9 }}>
                <Press onPress={() => updateChatStyle({ bgPhoto: 'none', bg: '#FFFFFF' })} style={[s.bgThumb, { backgroundColor: '#FFFFFF' }, !hasPhoto && chatStyle.bg === '#FFFFFF' ? { borderColor: dark ? '#FFFFFF' : '#000000' } : null]}>
                  <Text style={s.bgThumbTxt}>기본</Text>
                </Press>
                <Press onPress={() => updateChatStyle({ bgPhoto: 'custom' })} style={[s.bgThumb, hasPhoto ? { borderColor: dark ? '#FFFFFF' : '#000000' } : null]}>
                  <Image source={IMG.chatBg} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  <Text style={s.bgThumbTxt}>내 사진</Text>
                </Press>
                {[['#F5F6F8', '스노우'], ['#FDF6EC', '크림'], ['#EEF4FA', '스카이'], ['#F3EFFA', '라벤더'], ['#F0F5F1', '세이지'], ['#FCEFF2', '블로썸'], ['#1C1C1E', '다크']].map(([col, nm]) => {
                  const active = !hasPhoto && chatStyle.bg === col;
                  const isD = col === '#1C1C1E';
                  return (
                    <Press key={col} onPress={() => updateChatStyle({ bgPhoto: 'none', bg: col })} style={[s.bgThumb, { backgroundColor: col }, active ? { borderColor: dark ? '#FFFFFF' : '#000000' } : null]}>
                      <Text style={[s.bgThumbTxt, { color: isD ? '#FFFFFF' : '#111111', backgroundColor: isD ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.72)' }]}>{nm}</Text>
                    </Press>
                  );
                })}
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Press onPress={() => updateChatStyle({ bgPhotoMode: 'clear' })} style={[s.pillBtn, chatStyle.bgPhotoMode === 'clear' ? { backgroundColor: dark ? '#FFFFFF' : '#000000' } : null]}>
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: chatStyle.bgPhotoMode === 'clear' ? (dark ? '#000' : '#FFF') : c.ink }}>선명한 원본</Text>
                </Press>
                <Press onPress={() => updateChatStyle({ bgPhotoMode: 'blur' })} style={[s.pillBtn, chatStyle.bgPhotoMode === 'blur' ? { backgroundColor: dark ? '#FFFFFF' : '#000000' } : null]}>
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: chatStyle.bgPhotoMode === 'blur' ? (dark ? '#000' : '#FFF') : c.ink }}>불투명 처리 (가독성)</Text>
                </Press>
              </View>
            </View>

            <ColorRow label="내 말풍선 색" colors={CHAT_PRESETS.bubble} value={chatStyle.bubble} onPick={(v) => updateChatStyle({ bubble: v })} />
            <ColorRow label="내 글씨 색" colors={CHAT_PRESETS.text} value={chatStyle.text} onPick={(v) => updateChatStyle({ text: v })} />
            <ColorRow label="상대 말풍선 색" colors={CHAT_PRESETS.themBubble} value={chatStyle.themBubble} onPick={(v) => updateChatStyle({ themBubble: v })} />
            <ColorRow label="상대 글씨 색" colors={CHAT_PRESETS.themText} value={chatStyle.themText} onPick={(v) => updateChatStyle({ themText: v })} />
            <ColorRow label="읽지 않음 하트 색" colors={CHAT_PRESETS.heart} value={chatStyle.readHeart} onPick={(v) => updateChatStyle({ readHeart: v })} />

            <View style={[s.groupBox, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)', borderColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)' }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: c.ink }}>상대 자동 답장 (미리보기)</Text>
                <Text style={{ fontSize: 12, color: c.muted2, marginTop: 2 }}>끄면 읽지 않음 하트가 그대로 유지돼요</Text>
              </View>
              <Toggle value={!!chatStyle.autoReply} onValueChange={(v) => updateChatStyle({ autoReply: v })} />
            </View>
            <Btn label="보낸 메시지 읽음 처리해 보기" onPress={() => { markMyRead(); toast('보낸 메시지를 읽음 처리했어요'); }} style={{ marginTop: 10 }} />
            <Btn label="기본값으로 되돌리기" kind="glass" onPress={() => { resetChatStyle(); toast('기본값으로 되돌렸어요'); }} style={{ marginTop: 8 }} />
          </View>
        )}
      </Sheet>
    </View>
  );
}

function ColorRow({ label, colors, value, onPick }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  return (
    <View style={[s.groupBox, { backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)', borderColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '800', color: c.ink }}>{label}</Text>
        <Text style={{ marginLeft: 'auto', fontSize: 12, fontWeight: '700', color: c.muted2 }}>{(value || '').toUpperCase()}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
        {colors.map((col) => (
          <Swatch key={col} color={col} selected={value === col} onPress={() => onPick(col)} size={28} />
        ))}
      </View>
    </View>
  );
}

function MessageRow({ m, first, last, meAvatar, themAvatar, bubbleColor, textColor, themBubble, themText, heartColor, dark, onLongPress, replyMsg }) {
  const me = m.from === 'me';
  const av = me ? meAvatar : themAvatar;
  const radiusStyle = me
    ? { borderTopRightRadius: first ? 22 : 10, borderBottomRightRadius: last ? 22 : 10 }
    : { borderTopLeftRadius: first ? 22 : 10, borderBottomLeftRadius: last ? 22 : 10 };

  let bubble;
  if (m.kind === 'photo') {
    bubble = <Image source={m.img} style={{ width: 210, maxWidth: 230, aspectRatio: 4 / 3, borderRadius: 16, backgroundColor: '#E5E5EA' }} resizeMode="cover" />;
  } else if (m.kind === 'ticket') {
    const t = m.ticket || {};
    bubble = (
      <LinearGradient colors={['#FFFFFF', '#F4F6FB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 18, paddingVertical: 13, paddingHorizontal: 14, minWidth: 212, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontStyle: 'italic', fontWeight: '900', fontSize: 13.5, color: '#000000' }}>KORAIL <Text style={{ fontWeight: '900' }}>KTX</Text></Text>
          <View style={{ paddingHorizontal: 6, paddingVertical: 1, borderRadius: 99, backgroundColor: '#000000' }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF' }}>{me ? '나' : '상대'}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#000000' }}>{t.dep}</Text>
          <Text style={{ fontSize: 14, color: 'rgba(0,0,0,0.75)' }}>→</Text>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#000000' }}>{t.arr}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
          <Text style={{ fontSize: 21, fontWeight: '800', color: '#000000', letterSpacing: -0.6 }}>{t.depT}</Text>
          <Text style={{ fontSize: 17, color: 'rgba(0,0,0,0.85)' }}>⟶</Text>
          <Text style={{ fontSize: 21, fontWeight: '800', color: '#000000', letterSpacing: -0.6 }}>{t.arrT}</Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.14)', paddingTop: 7, marginTop: 6, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#000000' }}>{fmtShort(t.date)} ({fmtKo(t.date).split('(')[1] ? fmtKo(t.date).split('(')[1].replace(')', '') : ''})</Text>
          <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#000000' }}>{t.train} {t.trainNo || ''}</Text>
        </View>
      </LinearGradient>
    );
  } else if (m.kind === 'link') {
    bubble = (
      <View style={{ padding: 0, borderRadius: 20, overflow: 'hidden', minWidth: 212, maxWidth: 250, backgroundColor: dark ? 'rgba(28,28,30,0.94)' : 'rgba(255,255,255,0.94)', borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 9, paddingHorizontal: 12, paddingBottom: 6 }}>
          <Text style={{ fontSize: 11.5, fontWeight: '800', color: dark ? '#98989F' : '#6B6B70' }}>🔗 장소 링크</Text>
        </View>
        <View style={{ paddingHorizontal: 12, paddingBottom: 11 }}>
          <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: -0.3, color: dark ? '#F5F5F7' : '#000000' }}>{m.title}</Text>
          <Text style={{ fontSize: 12.5, color: dark ? '#98989F' : '#6B6B70', marginTop: 2 }}>{m.sub}{m.url ? `\n${m.url}` : ''}</Text>
        </View>
      </View>
    );
  } else {
    bubble = (
      <View style={[{
        paddingVertical: 10, paddingHorizontal: 15, borderRadius: 22,
        backgroundColor: me ? bubbleColor : themBubble,
        borderWidth: me ? 0 : 1, borderColor: 'rgba(0,0,0,0.07)',
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, shadowOffset: { width: 0, height: 2 },
      }, radiusStyle]}>
        <Text style={{ fontSize: 15.5, lineHeight: 22, letterSpacing: -0.22, color: me ? textColor : themText }}>{m.text}</Text>
      </View>
    );
  }

  const readHeart = (me && m.read === false) ? (
    <View style={{ position: 'absolute', left: -17, bottom: 3, width: 12, height: 12 }}>
      <Svg width="12" height="12" viewBox="0 0 16 15">
        <Path d="M8 14.1C7.6 14.1 1.4 9.7 1.4 4.8C1.4 2.5 3.1 0.9 5.2 0.9C6.5 0.9 7.5 1.6 8 2.4C8.5 1.6 9.5 0.9 10.8 0.9C12.9 0.9 14.6 2.5 14.6 4.8C14.6 9.7 8.4 14.1 8 14.1Z" fill={heartColor} />
      </Svg>
    </View>
  ) : null;

  const reaction = m.reaction ? (
    <View style={{ position: 'absolute', top: -12, [me ? 'left' : 'right']: -20, width: 28, height: 28, borderRadius: 14, backgroundColor: dark ? '#3A3A3C' : '#F2F2F7', borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, zIndex: 4 }}>
      <Text style={{ fontSize: 15, lineHeight: 18 }}>{m.reaction}</Text>
    </View>
  ) : null;

  const avatarEl = first ? (
    <Press onLongPress={onLongPress} delayLongPress={350}>
      <Image source={av} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E5E5EA' }} />
    </Press>
  ) : <View style={{ width: 32, height: 1 }} />;

  return (
    <View style={{ marginTop: first ? 14 : 4, alignItems: me ? 'flex-end' : 'flex-start' }}>
      {replyMsg ? (
        <View style={{ marginBottom: 4, alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '74%' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingHorizontal: 11, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.05)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' }}>
            <Ionicons name="arrow-undo" size={12} color={dark ? '#AEAEB2' : '#555555'} />
            <Text numberOfLines={1} style={{ fontSize: 12.5, fontWeight: '500', color: dark ? '#C7C7CC' : '#555555' }}>{replyMsg.text || '메시지'}</Text>
          </View>
        </View>
      ) : null}
      <View style={{ width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 8, justifyContent: me ? 'flex-end' : 'flex-start' }}>
        {!me ? avatarEl : null}
        <Press onLongPress={onLongPress} delayLongPress={350} style={{ maxWidth: '74%', alignItems: me ? 'flex-end' : 'flex-start', position: 'relative' }}>
          {reaction}
          {bubble}
          {readHeart}
        </Press>
        {me ? avatarEl : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backPill: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  toolBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '900', letterSpacing: -0.5, color: '#000000', marginTop: 14, marginBottom: 4 },
  groupBox: { padding: 13, paddingHorizontal: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.78)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', marginTop: 10 },
  bgThumb: { width: 66, height: 58, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4, backgroundColor: '#F1F1F4', borderWidth: 2, borderColor: 'transparent' },
  bgThumbOn: { borderColor: '#000000' },
  bgThumbTxt: { fontSize: 11, fontWeight: '800', color: '#111111', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 7, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden' },
  pillBtn: { height: 34, paddingHorizontal: 13, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.06)', alignItems: 'center', justifyContent: 'center' },
});
