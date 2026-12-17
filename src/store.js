import React, { createContext, useContext, useMemo, useRef, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { light, dark } from './theme';
import {
  COUPLE, TICKET, DEFAULT_MEMO, INITIAL_MESSAGES, INITIAL_ARCHIVE, AUTO_REPLIES,
  SHARE_ITEMS, DEFAULT_VISITED, PINS, DEFAULT_MOODS, CAL_EVENTS,
  DEFAULT_CHAT_STYLE, ALBUMS,
} from './data';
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
  const defs = [
    ['100일', 99], ['200일', 199], ['300일', 299], ['1주년', 365],
    ['400일', 399], ['500일', 499], ['2주년', 730],
  ];
  return defs.map(([label, off]) => {
    const date = addDays(startDate, off);
    return { label, date, d: diffDays(date, todayStr()) };
  });
}

export function upcomingMilestones(startDate, count = 3) {
  return allMilestones(startDate).filter((m) => m.d >= 0).sort((a, b) => a.d - b.d).slice(0, count);
}

export function AppProvider({ children }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState('system'); // light | dark | system
  const [entered, setEntered] = useState(false);
  const [demo, setDemo] = useState(true);

  // 홈 위젯 · 메모
  const [widgets, setWidgets] = useState({ ticket: true, memo: true });
  const [memo, setMemo] = useState(DEFAULT_MEMO);

  // 채팅
  const [chatStyle, setChatStyle] = useState({ ...DEFAULT_CHAT_STYLE });
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [typing, setTyping] = useState(false);
  const [archive, setArchive] = useState(INITIAL_ARCHIVE);

  // 우리 공간
  const [shares, setShares] = useState(SHARE_ITEMS);
  const [visited, setVisited] = useState(DEFAULT_VISITED);
  const [pins, setPins] = useState(PINS);
  const [moods, setMoods] = useState(DEFAULT_MOODS);
  const [events, setEvents] = useState(CAL_EVENTS);

  // 사진첩
  const [favorites, setFavorites] = useState({});

  // 알림 (데모용)
  const [notif, setNotif] = useState({ train: true, anniv: true, chat: true });
  const [locked, setLocked] = useState(false);

  // 토스트
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  const scheme = theme === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : theme;

  const chatStyleRef = useRef(chatStyle);
  chatStyleRef.current = chatStyle;

  const enter = useCallback((withDemo) => {
    setDemo(!!withDemo);
    setEntered(true);
  }, []);

  const logout = useCallback(() => setEntered(false), []);

  /* ---------- 홈 ---------- */
  const toggleWidget = useCallback((key) => {
    setWidgets((w) => ({ ...w, [key]: !w[key] }));
  }, []);

  /* ---------- 채팅 ---------- */
  const pushMessage = useCallback((msg) => {
    setMessages((prev) => [...prev, { id: uid('m'), ts: Date.now(), ...msg }]);
  }, []);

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
          { id: uid('r'), from: 'them', kind: 'text', text: reply, ts: Date.now() },
        ]);
      }, 2300);
    }
    if (st.autoRead) {
      setTimeout(() => {
        setMessages((prev) => prev.map((m) => (m.from === 'me' ? { ...m, read: true } : m)));
      }, 2600);
    }
  }, [pushMessage]);

  const markMyRead = useCallback(() => {
    setMessages((prev) => prev.map((m) => (m.from === 'me' ? { ...m, read: true } : m)));
  }, []);

  const setReaction = useCallback((id, emoji) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, reaction: m.reaction === emoji ? undefined : emoji } : m)));
  }, []);

  const updateChatStyle = useCallback((patch) => {
    setChatStyle((s) => ({ ...s, ...patch, custom: true }));
  }, []);
  const resetChatStyle = useCallback(() => setChatStyle({ ...DEFAULT_CHAT_STYLE }), []);

  const addArchivePhoto = useCallback((photo) => {
    setArchive((a) => ({ ...a, photos: [...a.photos, photo] }));
  }, []);

  /* ---------- 우리 공간 ---------- */
  const toggleShareCheck = useCallback((shareId, idx) => {
    setShares((prev) => prev.map((s) => {
      if (s.id !== shareId || !s.checked) return s;
      const checked = s.checked.slice();
      checked[idx] = !checked[idx];
      return { ...s, checked };
    }));
  }, []);

  const addShare = useCallback((item) => {
    setShares((prev) => [{ id: uid('s'), ...item }, ...prev]);
  }, []);

  const toggleRegion = useCallback((id) => {
    setVisited((v) => ({ ...v, [id]: !v[id] }));
  }, []);

  const cyclePin = useCallback((id) => {
    const order = ['want', 'planned', 'done'];
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, status: order[(order.indexOf(p.status) + 1) % 3] } : p)));
  }, []);

  const setMood = useCallback((dateStr, emoji) => {
    setMoods((m) => ({ ...m, [dateStr]: emoji }));
  }, []);

  const addEvent = useCallback((dateStr, label) => {
    setEvents((e) => ({ ...e, [dateStr]: [...(e[dateStr] || []), { label }] }));
  }, []);

  /* ---------- 사진첩 ---------- */
  const toggleFavorite = useCallback((id) => {
    setFavorites((f) => ({ ...f, [id]: !f[id] }));
  }, []);

  /* ---------- 데모 토글 (연결/해제) ---------- */
  const connectCouple = useCallback(() => setDemo(true), []);

  const value = useMemo(() => ({
    scheme, theme, setTheme,
    entered, enter, logout, demo, setDemo, connectCouple,
    couple: COUPLE, ticket: TICKET,
    widgets, toggleWidget, setWidgets, memo, setMemo,
    chatStyle, updateChatStyle, resetChatStyle,
    messages, sendMessage, markMyRead, setReaction, typing, setMessages,
    archive, addArchivePhoto,
    shares, toggleShareCheck, addShare,
    visited, toggleRegion,
    pins, cyclePin,
    moods, setMood,
    events, addEvent,
    favorites, toggleFavorite,
    notif, setNotif, locked, setLocked,
    toast, toastMsg,
    allAlbums: ALBUMS,
  }), [
    scheme, theme, entered, enter, logout, demo, connectCouple,
    widgets, toggleWidget, memo, chatStyle, updateChatStyle, resetChatStyle,
    messages, sendMessage, markMyRead, setReaction, typing,
    archive, addArchivePhoto, shares, toggleShareCheck, addShare,
    visited, toggleRegion, pins, cyclePin, moods, setMood, events, addEvent,
    favorites, toggleFavorite, notif, locked, toast, toastMsg,
  ]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
