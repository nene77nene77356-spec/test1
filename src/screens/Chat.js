import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, Image, KeyboardAvoidingView, Platform,
  Pressable, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Seg, Toggle, Btn, Swatch, Field } from '../ui';
import { IMG, CHAT_STYLE_PRESETS, TICKET } from '../data';
import { fmtShort, weekday } from '../utils';

const REACTIONS = ['❤️', '😂', '👍', '😮', '😢', '🙏'];

function effectiveStyle(cs, dark) {
  if (cs.custom) return cs;
  if (!dark) return cs;
  return {
    ...cs,
    bg: '#0E0E10',
    bubble: '#0A84FF',
    bubbleText: '#000000',
    themBubble: '#2C2C2E',
    themText: '#FFFFFF',
    heart: '#FFFFFF',
  };
}

export default function ChatScreen({ onBack }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const {
    chatStyle, updateChatStyle, resetChatStyle, messages, sendMessage,
    markMyRead, setReaction, typing, couple, demo, toast, archive, addArchivePhoto,
  } = app;

  const eff = useMemo(() => effectiveStyle(chatStyle, c.scheme === 'dark'), [chatStyle, c.scheme]);

  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [searchOn, setSearchOn] = useState(false);
  const [query, setQuery] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [tray, setTray] = useState(null);
  const [replyTo, setReplyTo] = useState(null);

  const list = useMemo(() => {
    const q = query.trim();
    if (!q) return messages;
    return messages.filter((m) => (m.text || '').includes(q) || (m.title || '').includes(q));
  }, [messages, query]);

  const scrollEnd = () => {
    if (listRef.current && list.length) {
      try { listRef.current.scrollToEnd({ animated: true }); } catch (e) { /* noop */ }
    }
  };
  useEffect(() => {
    const t = setTimeout(scrollEnd, 60);
    return () => clearTimeout(t);
  }, [messages.length, typing, query]);

  const doSend = () => {
    const v = text.trim();
    if (!v) return;
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) { /* noop */ }
    sendMessage(v, replyTo ? { replyTo: replyTo.id } : {});
    setText('');
    setReplyTo(null);
  };

  const sendExtra = (extra) => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) { /* noop */ }
    sendMessage('', extra);
    if (extra.kind === 'photo') addArchivePhoto({ id: 'ap' + Date.now(), src: 'albumPohang', caption: '포항 바다' });
    setPlusOpen(false);
  };

  const openTray = (m) => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch (e) { /* noop */ }
    setTray(m);
  };

  return (
    <View style={{ flex: 1, backgroundColor: eff.bg }}>
      {eff.bgPhoto ? (
        <>
          <Image source={IMG.chatBg} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.26)' }]} />
        </>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={list}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingTop: insets.top + 72, paddingBottom: 104, paddingHorizontal: 14 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollEnd}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={typing ? <TypingBubble eff={eff} /> : <View style={{ height: 8 }} />}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 40 }}>
              <Text style={{ fontSize: 13, color: c.muted }}>검색 결과가 없어요</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const prev = messages[messages.indexOf(item) - 1];
            const next = messages[messages.indexOf(item) + 1];
            const first = !prev || prev.from !== item.from;
            const last = !next || next.from !== item.from;
            const isLastOverall = item.id === messages[messages.length - 1].id;
            return (
              <MessageRow
                m={item}
                first={first}
                last={last}
                isLastOverall={isLastOverall}
                eff={eff}
                c={c}
                repeatText={
                  item.replyTo ? (messages.find((x) => x.id === item.replyTo) || {}).text : null
                }
                onLongPress={() => openTray(item)}
                onPressReaction={() => setReaction(item.id, item.reaction)}
              />
            );
          }}
        />

        {/* 상단 플로팅 바 */}
        <View style={{ position: 'absolute', top: insets.top + 6, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 20 }}>
          <Press onPress={onBack} style={[s.roundGlass, { backgroundColor: c.glass, borderColor: c.glassBorder }]}>
            <Ionicons name="chevron-back" size={20} color={c.ink} />
          </Press>

          <View style={{ alignItems: 'center' }}>
            {demo ? (
              <View style={{ flexDirection: 'row', gap: 5, marginBottom: 4 }}>
                <Image source={couple.partner.avatar} style={s.topAv} />
                <Image source={couple.me.avatar} style={s.topAv} />
              </View>
            ) : null}
            <Glass style={s.titlePill}>
              <Text style={{ fontSize: 14.5, fontWeight: '700', color: c.ink, letterSpacing: -0.3 }} numberOfLines={1}>
                {demo ? `${couple.partner.name} ${eff.emoji} ${couple.me.name}` : '우리의 채팅'}
              </Text>
              <Ionicons name="chevron-forward" size={12} color={c.muted} style={{ marginLeft: 3 }} />
            </Glass>
          </View>

          <Glass style={s.tools}>
            <Press onPress={() => setSearchOn((v) => !v)} style={s.toolBtn}>
              <Ionicons name="search" size={17} color={c.ink} />
            </Press>
            <View style={{ width: 1, height: 15, backgroundColor: c.line2 }} />
            <Press onPress={() => setDrawer(true)} style={s.toolBtn}>
              <Ionicons name="ellipsis-horizontal" size={17} color={c.ink} />
            </Press>
          </Glass>
        </View>

        {/* 검색 바 */}
        {searchOn ? (
          <Glass style={{ position: 'absolute', top: insets.top + 66, left: 14, right: 14, zIndex: 22, flexDirection: 'row', alignItems: 'center', borderRadius: 22, paddingLeft: 14, paddingRight: 6, height: 42 }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="대화 검색"
              placeholderTextColor={c.muted}
              autoFocus
              style={{ flex: 1, fontSize: 15, color: c.ink, height: 38 }}
            />
            <Press onPress={() => { setSearchOn(false); setQuery(''); }} style={[s.toolBtn, { backgroundColor: c.chip }]}>
              <Ionicons name="close" size={15} color={c.ink} />
            </Press>
          </Glass>
        ) : null}

        {/* 답장 미리보기 */}
        {replyTo ? (
          <Glass style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 74, zIndex: 26, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 }}>
            <Ionicons name="return-up-back" size={15} color={c.muted} style={{ marginRight: 6 }} />
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 13, fontWeight: '600', color: c.ink }}>
              {(replyTo.text || '메시지').slice(0, 60)}
            </Text>
            <Press onPress={() => setReplyTo(null)} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={13} color={c.ink} />
            </Press>
          </Glass>
        ) : null}

        {/* 입력 바 */}
        <View style={{ position: 'absolute', left: 10, right: 10, bottom: insets.bottom + 10, flexDirection: 'row', alignItems: 'flex-end', gap: 8, zIndex: 25 }}>
          <Press onPress={() => setPlusOpen(true)} style={[s.plusBtn, { backgroundColor: c.glass, borderColor: c.glassBorder }]}>
            <Ionicons name="add" size={25} color={c.ink} />
          </Press>

          <Glass style={{ flex: 1, minHeight: 50, borderRadius: 25, flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 16, paddingRight: 6, paddingVertical: 6 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="메시지"
              placeholderTextColor={c.muted}
              multiline
              style={{ flex: 1, fontSize: 16, lineHeight: 22, maxHeight: 104, paddingVertical: 8, color: c.ink }}
            />
            <Press
              onPress={doSend}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: text.trim() ? c.accent : c.line2, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="arrow-up" size={19} color={text.trim() ? c.onAccent : c.muted} />
            </Press>
          </Glass>
        </View>
      </KeyboardAvoidingView>

      {/* 탭백 트레이 */}
      {tray ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setTray(null)} />
          <View style={{ position: 'absolute', top: insets.top + 110, left: 0, right: 0, alignItems: 'center' }}>
            <Glass style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 31, paddingHorizontal: 7, paddingVertical: 6 }}>
              {REACTIONS.map((em) => (
                <Press
                  key={em}
                  onPress={() => { setReaction(tray.id, em); setTray(null); }}
                  style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontSize: 21 }}>{em}</Text>
                </Press>
              ))}
              <View style={{ width: 1, height: 20, backgroundColor: c.line2, marginHorizontal: 3 }} />
              <Press
                onPress={() => { setReplyTo(tray); setTray(null); }}
                style={{ flexDirection: 'row', alignItems: 'center', height: 38, paddingHorizontal: 12, borderRadius: 19, backgroundColor: c.chip }}
              >
                <Ionicons name="return-up-back" size={15} color={c.ink} />
                <Text style={{ fontSize: 13, fontWeight: '800', color: c.ink, marginLeft: 3 }}>답장</Text>
              </Press>
            </Glass>
          </View>
        </View>
      ) : null}

      {/* + 서랍 */}
      <Sheet visible={plusOpen} onClose={() => setPlusOpen(false)} title="보내기">
        <PlusRow icon="image-outline" label="사진 보내기" sub="사진첩에서 고른 사진을 보내요" onPress={() => sendExtra({ kind: 'photo', image: IMG.albumPohang })} />
        <PlusRow icon="train-outline" label="기차표 보내기" sub="받은 코레일 예매표 카드" onPress={() => sendExtra({ kind: 'ticket', ticket: TICKET })} />
        <PlusRow icon="link-outline" label="링크 보내기" sub="함께 볼 링크 카드" onPress={() => sendExtra({ kind: 'link', title: '포항 스페이스워크', url: 'https://www.spacewalk.or.kr' })} />
        <PlusRow icon="game-controller-outline" label="미니게임" sub="준비 중이에요 · 8볼 당구, 가위바위보" onPress={() => { setPlusOpen(false); toast('미니게임은 다음 업데이트에서 만나요'); }} last />
      </Sheet>

      {/* 채팅 서랍 */}
      <ChatDrawer
        visible={drawer}
        onClose={() => setDrawer(false)}
        eff={eff}
        c={c}
        app={app}
        archive={archive}
        messages={messages}
        markMyRead={markMyRead}
      />
    </View>
  );
}

/* ---------- 메시지 한 줄 ---------- */
function MessageRow({ m, first, last, isLastOverall, eff, c, repeatText, onLongPress, onPressReaction }) {
  const me = m.from === 'me';
  const isCard = m.kind === 'ticket' || m.kind === 'link';
  const tailRadius = me
    ? { borderTopRightRadius: first ? 22 : 10, borderBottomRightRadius: last ? 22 : 10 }
    : { borderTopLeftRadius: first ? 22 : 10, borderBottomLeftRadius: last ? 22 : 10 };

  let content;
  if (m.kind === 'photo') {
    content = (
      <Press onLongPress={onLongPress} delayLongPress={280}>
        <Image source={m.image || IMG.albumPohang} style={{ width: 210, height: 158, borderRadius: 18 }} resizeMode="cover" />
      </Press>
    );
  } else if (m.kind === 'ticket') {
    const t = m.ticket || TICKET;
    content = (
      <Press onLongPress={onLongPress} delayLongPress={280} style={[s.cardBubble, { backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.08)' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10 }}>
          <Ionicons name="train-outline" size={14} color="#6B6B70" />
          <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#6B6B70', marginLeft: 5 }}>기차표 · {t.train} {t.trainNo}호</Text>
        </View>
        <View style={{ paddingHorizontal: 12, paddingBottom: 12, paddingTop: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#000' }}>{t.dep}</Text>
            <Ionicons name="arrow-forward" size={13} color="rgba(0,0,0,0.5)" />
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#000' }}>{t.arr}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
            <Text style={{ fontSize: 21, fontWeight: '800', color: '#000', letterSpacing: -0.6 }}>{t.depT}</Text>
            <Text style={{ fontSize: 21, fontWeight: '800', color: '#000', letterSpacing: -0.6 }}>{t.arrT}</Text>
          </View>
          <View style={{ borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.1)', marginTop: 8, paddingTop: 6, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#6B6B70' }}>{fmtShort(t.date)} ({weekday(t.date)})</Text>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#6B6B70' }}>{t.train}</Text>
          </View>
        </View>
      </Press>
    );
  } else if (m.kind === 'link') {
    content = (
      <Press onLongPress={onLongPress} delayLongPress={280} style={[s.cardBubble, { backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.08)' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10 }}>
          <Ionicons name="link-outline" size={14} color="#6B6B70" />
          <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#6B6B70', marginLeft: 5 }}>링크</Text>
        </View>
        <View style={{ paddingHorizontal: 12, paddingBottom: 12, paddingTop: 4 }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: '#000', letterSpacing: -0.3 }}>{m.title}</Text>
          <Text style={{ fontSize: 12.5, color: '#0A84FF', marginTop: 3 }} numberOfLines={1}>{m.url}</Text>
        </View>
      </Press>
    );
  } else {
    content = (
      <Press
        onLongPress={onLongPress}
        delayLongPress={280}
        onPress={() => { if (m.reaction) onPressReaction && onPressReaction(); }}
        style={[
          s.bubble,
          tailRadius,
          {
            backgroundColor: me ? eff.bubble : eff.themBubble,
            borderWidth: me ? 0 : 1,
            borderColor: me ? 'transparent' : 'rgba(0,0,0,0.07)',
          },
          m.reaction ? { marginTop: 12 } : null,
        ]}
      >
        <Text style={{ fontSize: 15.5, lineHeight: 21.5, letterSpacing: -0.2, color: me ? eff.bubbleText : eff.themText }}>
          {m.text}
        </Text>
      </Press>
    );
  }

  return (
    <View style={{ marginTop: first ? 14 : 4, alignItems: me ? 'flex-end' : 'flex-start' }}>
      {repeatText ? (
        <View style={{ marginBottom: 3, maxWidth: '78%' }}>
          <Text numberOfLines={1} style={{ fontSize: 12, color: c.muted, fontWeight: '600' }}>
            ↩ {repeatText}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', maxWidth: '82%' }}>
        {me && !m.read && m.kind === 'text' ? (
          <View style={{ marginRight: 4, marginBottom: 4 }}>
            <Ionicons name="heart" size={11} color={eff.heart} />
          </View>
        ) : null}

        <View style={{ position: 'relative' }}>
          {content}
          {m.reaction ? (
            <Press
              onPress={() => onPressReaction && onPressReaction()}
              style={[
                s.tapback,
                me ? { left: -16 } : { right: -16 },
              ]}
            >
              <Text style={{ fontSize: 15, lineHeight: 18 }}>{m.reaction}</Text>
            </Press>
          ) : null}
        </View>
      </View>

      {me && isLastOverall ? (
        <Text style={{ fontSize: 12, color: c.muted, marginTop: 3, marginRight: 2, fontWeight: '500' }}>
          {m.read ? '읽음' : '전송됨'}
        </Text>
      ) : null}
    </View>
  );
}

function TypingBubble({ eff }) {
  return (
    <View style={{ marginTop: 10, alignItems: 'flex-start' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: eff.themBubble, borderRadius: 22, borderTopLeftRadius: 22, paddingHorizontal: 15, paddingVertical: 12 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#B3B3B8', opacity: 0.7 }} />
        ))}
      </View>
    </View>
  );
}

function PlusRow({ icon, label, sub, onPress, last }) {
  const c = useTheme();
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line }}>
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
        <Ionicons name={icon} size={20} color={c.ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: c.ink }}>{label}</Text>
        <Text style={{ fontSize: 12, color: c.muted2, marginTop: 2 }}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={c.muted} />
    </Press>
  );
}

/* ---------- 채팅 서랍 ---------- */
function ChatDrawer({ visible, onClose, eff, c, app, archive, messages }) {
  const { chatStyle, updateChatStyle, resetChatStyle, markMyRead, toast, couple } = app;
  const [emoji, setEmoji] = useState(eff.emoji);
  useEffect(() => { setEmoji(eff.emoji); }, [eff.emoji]);

  const photoCount = archive.photos.length + messages.filter((m) => m.kind === 'photo').length;
  const linkCount = archive.links.length + messages.filter((m) => m.kind === 'link').length;
  const ticketCount = archive.tickets.length + messages.filter((m) => m.kind === 'ticket').length;

  const hexOrRgb = (label, key, presets) => (
    <View style={{ marginTop: 12 }}>
      <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2, marginBottom: 6 }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {presets.map((color) => (
          <Swatch
            key={color}
            color={color}
            selected={(eff[key] || '').toUpperCase() === color.toUpperCase()}
            onPress={() => updateChatStyle({ [key]: color })}
          />
        ))}
      </View>
    </View>
  );

  return (
    <Sheet visible={visible} onClose={onClose} title="채팅방 서랍" maxHeight="90%">
      {/* 모아보기 */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <ArchiveChip icon="image-outline" label="사진" count={photoCount} />
        <ArchiveChip icon="link-outline" label="링크" count={linkCount} />
        <ArchiveChip icon="train-outline" label="기차표" count={ticketCount} />
      </View>

      <Text style={{ fontSize: 15, fontWeight: '900', color: c.ink, marginTop: 16, letterSpacing: -0.4 }}>채팅방 꾸미기</Text>
      <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 2 }}>여기서 바꾼 스타일은 내 기기에만 적용돼요.</Text>

      {hexOrRgb('말풍선 색', 'bubble', CHAT_STYLE_PRESETS.bubble)}
      {hexOrRgb('글씨 색 (내 말풍선)', 'bubbleText', CHAT_STYLE_PRESETS.bubbleText)}
      {hexOrRgb('상대 말풍선 색', 'themBubble', CHAT_STYLE_PRESETS.themBubble)}
      {hexOrRgb('상대 글씨 색', 'themText', CHAT_STYLE_PRESETS.themText)}
      {hexOrRgb('배경 색', 'bg', CHAT_STYLE_PRESETS.bg)}

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingVertical: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink }}>배경 사진</Text>
          <Text style={{ fontSize: 11.5, color: c.muted2, marginTop: 2 }}>사진 위에 옅은 막을 덮어 가독성을 지켜요</Text>
        </View>
        <Toggle value={!!chatStyle.bgPhoto} onValueChange={(v) => updateChatStyle({ bgPhoto: v })} />
      </View>

      {hexOrRgb('읽지 않음 하트 색', 'heart', CHAT_STYLE_PRESETS.heart)}

      <View style={{ marginTop: 6 }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2, marginBottom: 6 }}>가운데 이모지</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {CHAT_STYLE_PRESETS.emojis.map((em) => (
            <Swatch
              key={em}
              color={c.chip}
              selected={eff.emoji === em}
              onPress={() => updateChatStyle({ emoji: em })}
            />
          ))}
          <TextInput
            value={emoji}
            onChangeText={(v) => { setEmoji(v); if (v.trim()) updateChatStyle({ emoji: v.trim() }); }}
            maxLength={4}
            style={{ width: 46, height: 32, borderRadius: 10, backgroundColor: c.inputBg, textAlign: 'center', fontSize: 16, color: c.ink, marginBottom: 8 }}
          />
        </View>
      </View>

      {/* 미리보기 도구 */}
      <Text style={{ fontSize: 15, fontWeight: '900', color: c.ink, marginTop: 14, letterSpacing: -0.4 }}>미리보기 도구</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink }}>상대 자동 답장</Text>
          <Text style={{ fontSize: 11.5, color: c.muted2, marginTop: 2 }}>켜면 보낸 메시지에 상대가 바로 답장해요</Text>
        </View>
        <Toggle value={!!chatStyle.autoReply} onValueChange={(v) => updateChatStyle({ autoReply: v })} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink }}>자동 읽음 (2.6초 후)</Text>
          <Text style={{ fontSize: 11.5, color: c.muted2, marginTop: 2 }}>보낸 메시지의 검정 하트가 저절로 사라져요</Text>
        </View>
        <Toggle value={!!chatStyle.autoRead} onValueChange={(v) => updateChatStyle({ autoRead: v })} />
      </View>

      <Btn
        label="보낸 메시지 읽음 처리해 보기"
        icon="heart-outline"
        onPress={() => { markMyRead(); toast('상대가 읽었어요 · 하트가 사라져요'); }}
        style={{ marginTop: 12 }}
      />

      <View style={{ height: 10 }} />
      <Btn
        label="기본값으로 되돌리기"
        kind="ghost"
        onPress={() => { resetChatStyle(); toast('기본 스타일로 되돌렸어요'); }}
      />
      <Btn label="닫기" kind="ghost" onPress={onClose} style={{ marginTop: 8 }} />
    </Sheet>
  );
}

function ArchiveChip({ icon, label, count }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 18, backgroundColor: c.chip }}>
      <Ionicons name={icon} size={18} color={c.ink} />
      <Text style={{ fontSize: 12, fontWeight: '800', color: c.ink, marginTop: 4 }}>{label}</Text>
      <Text style={{ fontSize: 11, color: c.muted2 }}>{count}개</Text>
    </View>
  );
}

const s = StyleSheet.create({
  bubble: {
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 22, maxWidth: '100%',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  cardBubble: {
    width: 230, borderRadius: 20, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 2 },
  },
  tapback: {
    position: 'absolute', top: -12, width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  roundGlass: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  topAv: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.95)' },
  titlePill: { height: 34, borderRadius: 17, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  tools: { height: 38, borderRadius: 19, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center' },
  toolBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  plusBtn: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
