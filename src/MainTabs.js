import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './store';
import { Glass, Press } from './ui';
import HomeScreen from './screens/Home';
import SpaceScreen from './screens/Space';
import ChatScreen from './screens/Chat';
import AlbumScreen from './screens/Album';
import MyScreen from './screens/My';

const TABS = [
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
        {tab === 'home' && <HomeScreen />}
        {tab === 'space' && <SpaceScreen />}
        {tab === 'chat' && <ChatScreen onBack={() => setTab('home')} />}
        {tab === 'album' && <AlbumScreen />}
        {tab === 'my' && <MyScreen />}
      </View>
      {tab !== 'chat' ? <TabBar tab={tab} setTab={setTab} /> : null}
    </View>
  );
}

function TabBar({ tab, setTab }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const dark = c.scheme === 'dark';
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 10, zIndex: 80 }}>
      <Glass intensity={30} style={{ height: 66, borderRadius: 33, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 }}>
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <Press
              key={t.key}
              onPress={() => setTab(t.key)}
              style={{
                flex: 1,
                height: 54,
                borderRadius: 27,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? (dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.55)') : 'transparent',
              }}
            >
              <Ionicons name={on ? t.iconOn : t.icon} size={22} color={c.ink} style={{ opacity: on ? 1 : 0.55 }} />
              <Text style={{ fontSize: 9.5, fontWeight: '800', letterSpacing: -0.2, color: c.ink, opacity: on ? 1 : 0.55, marginTop: 1 }}>
                {t.label}
              </Text>
            </Press>
          );
        })}
      </Glass>
    </View>
  );
}
