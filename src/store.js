import React, { createContext, useContext, useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { light, dark } from './theme';
import {
  COUPLE, TICKET, PARTNER_TICKET, EMPTY_TICKET, DEFAULT_MEMO, DEFAULT_DDAY_DECO,
  SHARES, DEFAULT_EVENTS, DEFAULT_PINS, SECTION_VISITED, DEFAULT_COUPONS, DEFAULT_TASTES,
  RECORD_KORAIL, RECORD_STAY, RECORD_POSTS, ALBUM_DEFS, TILE_CAPTION, IMG, CHATS,
  DEFAULT_CHAT_STYLE, AUTO_REPLIES,
} from './data';
import { KOREA_MUNI } from './korea-map-data';
import { addDays, todayStr, diffDays, uid } from './utils';

const AppCtx = createContext(null);

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error('AppProvider missing');
  return v;
}

export function useTheme() {
  const { scheme } = useApp();
  return scheme === 'dark' ? dark : light;
}

export function allMilestones(startDate) {
  const defs = [['100일', 99], ['200일', 199], ['300일', 299], ['1주년', 365], ['400일', 399], ['500일', 499], ['2주년', 730]];
  return defs.map(([label, off]) => {
    const date = addDays(startDate, off);
    return { label, date, d: diffDays(date, todayStr()) };
  });
}

const seedVisited = () => {
  const v = {};
  KOREA_MUNI.forEach((m) => { if (SECTION_VISITED.includes(m.name)) v[m.id] = true; });
  return v;
};

export function AppProvider({ children }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState('light');
  const [entered, setEntered] = useState(false);
  const [demo, setDemo] = useState(true);

  // 홈
  const [widgets, setWidgets] = useState({ ticket: true, memo: true });
  const [widgetColors, setWidgetColors] = useState({ ticketBg: '', ticketText: '', memoBg: '', memoText: '' });
  const [memo, setMemo] = useState(DEFAULT_MEMO);
  const [ddayStyle, setDdayStyle] = useState({ deco: DEFAULT_DDAY_DECO, decoColor: '#FFFFFF', numColor: '#FFFFFF' });
  const [ticket, setTicketState] = useState(TICKET);
  const [partnerTicket, setPartnerTicketState] = useState(PARTNER_TICKET);
  const [meAvatar, setMeAvatar] = useState(COUPLE.me.avatar);
  const [partnerAvatar, setPartnerAvatar] = useState(COUPLE.partner.avatar);
  const [bgResetKey, setBgResetKey] = useState(0);

  // 기념일
  const [annivStart, setAnnivStart] = useState(COUPLE.startDate);
  const [annivNext, setAnnivNext] = useState(COUPLE.nextMeet);

  // 채팅
  const [chatStyle, setChatStyle] = useState({ ...DEFAULT_CHAT_STYLE });
  const [messages, setMessages] = useState(CHATS.wooju.initial);
  const [typing, setTyping] = useState(false);

  // 우리 공간
  const [shares, setShares] = useState(SHARES);
  const [visited, setVisited] = useState(seedVisited);
  const [mapColor, setMapColor] = useState('#111111');
  const [pins, setPins] = useState(DEFAULT_PINS);
  const [events, setEvents] = useState(DEFAULT_EVENTS);

  // 사진첩
  const [albums, setAlbums] = useState(ALBUM_DEFS);
  const [photos, setPhotos] = useState([]); // {id, album, tile, caption, date}

  // 기록
  const [recKorail, setRecKorail] = useState(RECORD_KORAIL);
  const [recStay] = useState(RECORD_STAY);
  const [recPosts, setRecPosts] = useState(RECORD_POSTS);
  const [coupons] = useState(DEFAULT_COUPONS);
  const [tastes] = useState(DEFAULT_TASTES);

  // 토스트
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2000);
  }, []);

  const scheme = theme === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : theme;

  const chatStyleRef = useRef(chatStyle);
  chatStyleRef.current = chatStyle;

  const enter = useCallback((withDemo) => {
    setDemo(!!withDemo);
    if (!withDemo) {
      setTicketState({ ...EMPTY_TICKET });
      setPartnerTicketState({ ...EMPTY_TICKET });
      setMemo({ text: '', doodle: '', displayMode: 'both' });
      setShares([]);
      setPins([]);
      setMessages([]);
      setPhotos([]);
    }
    setEntered(true);
  }, []);
  const logout = useCallback(() => setEntered(false), []);

  /* ---------- 홈 ---------- */
  const toggleWidget = useCallback((key) => setWidgets((w) => ({ ...w, [key]: !w[key] })), []);
  const setTicket = useCallback((t) => setTicketState((prev) => ({ ...prev, ...t })), []);
  const setPartnerTicket = useCallback((t) => setPartnerTicketState((prev) => ({ ...prev, ...t })), []);
  const updateWidgetColors = useCallback((patch) => setWidgetColors((c) => ({ ...c, ...patch })), []);
  const resetWidgetColors = useCallback(() => setWidgetColors({ ticketBg: '', ticketText: '', memoBg: '', memoText: '' }), []);

  /* ---------- 채팅 ---------- */
  const pushMessage = useCallback((msg) => setMessages((prev) => [...prev, { id: uid('m'), ts: Date.now() / 1000, ...msg }]), []);

  const sendMessage = useCallback((text, extra = {}) => {
    const body = String(text || '').trim();
    if (!body && !extra.kind) return;
    pushMessage({ from: 'me', kind: 'text', text: body, read: false, ...extra });
    const st = chatStyleRef.current;
    if (st.autoReply) {
      setTimeout(() => setTyping(true), 700);
      setTimeout(() => {
        setTyping(false);
        const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
        setMessages((prev) => [
          ...prev.map((m) => (m.from === 'me' ? { ...m, read: true } : m)),
          { id: uid('r'), from: 'them', kind: 'text', text: reply, ts: Date.now() / 1000 },
        ]);
      }, 2100);
    }
  }, [pushMessage]);

  const sendRawMessage = useCallback((msg) => {
    pushMessage(msg);
  }, [pushMessage]);

  const markMyRead = useCallback(() => {
    setMessages((prev) => prev.map((m) => (m.from === 'me' ? { ...m, read: true } : m)));
  }, []);

  const setReaction = useCallback((id, emoji) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, reaction: m.reaction === emoji ? undefined : emoji } : m)));
  }, []);

  const deleteMessage = useCallback((id) => setMessages((prev) => prev.filter((m) => m.id !== id)), []);

  const updateChatStyle = useCallback((patch) => {
    setChatStyle((s) => ({ ...s, ...patch }));
  }, []);
  const resetChatStyle = useCallback(() => setChatStyle({ ...DEFAULT_CHAT_STYLE }), []);

  /* ---------- 우리 공간 ---------- */
  const addShare = useCallback((item) => setShares((prev) => [{ id: uid('s'), ts: Date.now(), ...item }, ...prev]), []);
  const updateShare = useCallback((id, patch) => setShares((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s))), []);
  const deleteShares = useCallback((ids) => setShares((prev) => prev.filter((s) => !ids.includes(s.id))), []);

  const toggleVisited = useCallback((id) => setVisited((v) => ({ ...v, [id]: !v[id] })), []);
  const setVisitedMany = useCallback((ids, val) => {
    setVisited((v) => {
      const n = { ...v };
      ids.forEach((id) => { if (val) n[id] = true; else delete n[id]; });
      return n;
    });
  }, []);

  const addPin = useCallback((pin) => setPins((prev) => [{ id: uid('p'), ...pin }, ...prev]), []);
  const cyclePinStatus = useCallback((id) => {
    const order = ['want', 'planned', 'done'];
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, status: order[(order.indexOf(p.status) + 1) % 3] } : p)));
  }, []);
  const deletePin = useCallback((id) => setPins((prev) => prev.filter((p) => p.id !== id)), []);

  const addEvent = useCallback((dateStr, title) => {
    setEvents((e) => ({ ...e, [dateStr]: [...(e[dateStr] || []), { id: uid('e'), title }] }));
  }, []);
  const deleteEvent = useCallback((dateStr, id) => {
    setEvents((e) => {
      const arr = (e[dateStr] || []).filter((x) => x.id !== id);
      const n = { ...e };
      if (arr.length) n[dateStr] = arr; else delete n[dateStr];
      return n;
    });
  }, []);

  /* ---------- 사진첩 ---------- */
  const addAlbum = useCallback((name) => setAlbums((prev) => [...prev, { id: uid('al'), name, base: 0, cover: null, tiles: [], custom: true }]), []);
  const deleteAlbums = useCallback((ids) => {
    setAlbums((prev) => prev.filter((a) => !ids.includes(a.id)));
    setPhotos((prev) => prev.filter((p) => !ids.includes(p.album)));
  }, []);
  const addPhoto = useCallback((albumId, tile) => {
    setPhotos((prev) => [...prev, { id: uid('ph'), album: albumId, tile: tile || 'album-pohang', caption: TILE_CAPTION[tile || 'album-pohang'] || '새 사진', date: todayStr() }]);
  }, []);
  const addPhotos = useCallback((albumId, tile, count) => {
    setPhotos((prev) => {
      const out = [...prev];
      for (let i = 0; i < count; i++) out.push({ id: uid('ph'), album: albumId, tile: tile || 'album-pohang', caption: TILE_CAPTION[tile || 'album-pohang'] || '사진', date: todayStr() });
      return out;
    });
  }, []);
  const deletePhotos = useCallback((ids) => setPhotos((prev) => prev.filter((p) => !ids.includes(p.id))), []);

  /* ---------- 기록 ---------- */
  const addRecPost = useCallback((post) => setRecPosts((prev) => [{ id: uid('rp'), ...post }, ...prev]), []);
  const deleteRecPost = useCallback((id) => setRecPosts((prev) => prev.filter((p) => p.id !== id)), []);

  // 데모 데이터 토글
  const resetDemoData = useCallback(() => {
    setTicketState(TICKET); setPartnerTicketState(PARTNER_TICKET); setMemo(DEFAULT_MEMO);
    setShares(SHARES); setPins(DEFAULT_PINS); setMessages(CHATS.wooju.initial);
    setAlbums(ALBUM_DEFS); setPhotos([]); setEvents(DEFAULT_EVENTS); setVisited(seedVisited());
    setRecPosts(RECORD_POSTS); setRecKorail(RECORD_KORAIL);
  }, []);

  const value = useMemo(() => ({
    scheme, theme, setTheme,
    entered, enter, logout, demo, setDemo, resetDemoData,
    couple: { ...COUPLE, me: { ...COUPLE.me, avatar: meAvatar }, partner: { ...COUPLE.partner, avatar: partnerAvatar } },
    meAvatar, setMeAvatar, partnerAvatar, setPartnerAvatar, bgResetKey, setBgResetKey,
    ticket, setTicket, partnerTicket, setPartnerTicket,
    widgets, toggleWidget, widgetColors, updateWidgetColors, resetWidgetColors,
    memo, setMemo, ddayStyle, setDdayStyle,
    annivStart, annivNext, setAnnivStart, setAnnivNext,
    chatStyle, updateChatStyle, resetChatStyle,
    messages, sendMessage, sendRawMessage, markMyRead, setReaction, deleteMessage, typing, setMessages,
    shares, addShare, updateShare, deleteShares,
    visited, toggleVisited, setVisitedMany, mapColor, setMapColor,
    pins, addPin, cyclePinStatus, deletePin,
    events, addEvent, deleteEvent,
    albums, addAlbum, deleteAlbums, photos, addPhoto, addPhotos, deletePhotos,
    recKorail, setRecKorail, recStay, recPosts, addRecPost, deleteRecPost, coupons, tastes,
    toast, toastMsg,
  }), [
    scheme, theme, entered, enter, logout, demo, resetDemoData,
    meAvatar, partnerAvatar, bgResetKey, ticket, partnerTicket,
    widgets, widgetColors, memo, ddayStyle, annivStart, annivNext,
    chatStyle, messages, typing, shares, visited, mapColor, pins, events,
    albums, photos, recKorail, recStay, recPosts, coupons, tastes,
    toast, toastMsg,
    toggleWidget, setTicket, setPartnerTicket, updateWidgetColors, resetWidgetColors,
    sendMessage, sendRawMessage, markMyRead, setReaction, deleteMessage, updateChatStyle, resetChatStyle,
    addShare, updateShare, deleteShares, toggleVisited, setVisitedMany, addPin, cyclePinStatus, deletePin,
    addEvent, deleteEvent, addAlbum, deleteAlbums, addPhoto, addPhotos, deletePhotos, addRecPost, deleteRecPost,
  ]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
