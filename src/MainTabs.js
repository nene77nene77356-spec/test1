import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Animated, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './store';
import { Glass, Press } from './ui';
import HomeScreen from './screens/Home';
import SpaceScreen from './screens/Space';
import ChatScreen from './screens/Chat';
import AlbumScreen from './screens/Album';
import MyScreen from './screens/My';

export const TABS = [
  { key: 'home', label: '홈', icon: 'home-outline', iconOn: 'home' },
  { key: 'space', label: '우리 공간', icon: 'heart-outline', iconOn: 'heart' },
  { key: 'chat', label: '채팅', icon: 'chatbubble-ellipses-outline', iconOn: 'chatbubble-ellipses' },
  { key: 'album', label: '사진첩', icon: 'images-outline', iconOn: 'images' },
  { key: 'my', label: '마이', icon: 'person-outline', iconOn: 'person' },
];

export default function MainTabs() {
  const c = useTheme();
  const [tab, setTab] = useState('home');

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && <HomeScreen onGoTab={setTab} />}
        {tab === 'space' && <SpaceScreen />}
        {tab === 'chat' && <ChatScreen onBack={() => setTab('home')} />}
        {tab === 'album' && <AlbumScreen onGoTab={setTab} />}
        {tab === 'my' && <MyScreen onGoTab={setTab} />}
      </View>
      {tab !== 'chat' ? <TabBar tab={tab} setTab={setTab} /> : null}
    </View>
  );
}

function TabBar({ tab, setTab }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const dark = c.scheme === 'dark';
  const barW = Math.min(width, 480) - 28;
  const innerW = barW - 16; // padding 0 8
  const btnW = innerW / TABS.length;
  const idx = Math.max(0, TABS.findIndex((t) => t.key === tab));
  const anim = useRef(new Animated.Value(idx)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: idx, useNativeDriver: true, speed: 16, bounciness: 8 }).start();
  }, [idx, anim]);

  const translateX = anim.interpolate({ inputRange: [0, TABS.length - 1], outputRange: [0, btnW * (TABS.length - 1)] });

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 10, zIndex: 80 }}>
      <Glass intensity={30} style={{ height: 66, borderRadius: 34, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }}>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute', left: 8, top: 6, width: btnW, height: 54, borderRadius: 27,
            backgroundColor: dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.34)',
            borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.62)',
            shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 5, shadowOffset: { width: 0, height: 2 },
            transform: [{ translateX }],
          }}
        />
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <Press
              key={t.key}
              onPress={() => setTab(t.key)}
              style={{ width: btnW, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name={on ? t.iconOn : t.icon} size={25} color={c.ink} style={{ opacity: on ? 1 : 0.52 }} />
              <Text style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: -0.2, color: c.ink, opacity: on ? 1 : 0.52, marginTop: 1 }}>
                {t.label}
              </Text>
            </Press>
          );
        })}
      </Glass>
    </View>
  );
}
