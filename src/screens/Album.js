import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Modal, Pressable, FlatList, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Btn, EmptyBox } from '../ui';

const { width: SCREEN_W } = Dimensions.get('window');

export default function AlbumScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { allAlbums, demo, favorites, toggleFavorite, toast } = useApp();
  const [albumId, setAlbumId] = useState(null);
  const [viewer, setViewer] = useState(null); // { albumId, index }
  const [addOpen, setAddOpen] = useState(false);

  const album = useMemo(() => allAlbums.find((a) => a.id === albumId) || null, [allAlbums, albumId]);

  /* ---------- 사진 보기 ---------- */
  if (viewer) {
    const a = allAlbums.find((x) => x.id === viewer.albumId);
    const photo = a.photos[viewer.index];
    const fav = !!favorites[photo.id];
    const move = (d) => {
      setViewer((v) => ({ ...v, index: (v.index + d + a.photos.length) % a.photos.length }));
    };
    return (
      <Modal visible animationType="fade" onRequestClose={() => setViewer(null)} statusBarTranslucent>
        <View style={{ flex: 1, backgroundColor: '#000000' }}>
          <View style={{ position: 'absolute', top: insets.top + 10, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 5 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>{viewer.index + 1} / {a.photos.length}</Text>
            <Press onPress={() => setViewer(null)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </Press>
          </View>

          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Image source={photo.src} style={{ width: SCREEN_W, height: SCREEN_W * 0.875 }} resizeMode="contain" />
          </View>

          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 18, paddingHorizontal: 20, paddingBottom: insets.bottom + 18, backgroundColor: 'rgba(0,0,0,0.55)' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.4 }}>{photo.caption}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 3 }}>{a.name} · {photo.date}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 }}>
              <Press
                onPress={() => {
                  try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) { /* noop */ }
                  toggleFavorite(photo.id);
                }}
                style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.16)' }}
              >
                <Ionicons name={fav ? 'heart' : 'heart-outline'} size={19} color={fav ? '#FF4D6D' : '#FFFFFF'} />
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14, marginLeft: 6 }}>{fav ? '좋아요' : '좋아요'}</Text>
              </Press>
              <Press onPress={() => move(-1)} style={s.viewerNav}><Ionicons name="chevron-back" size={20} color="#fff" /></Press>
              <Press onPress={() => move(1)} style={s.viewerNav}><Ionicons name="chevron-forward" size={20} color="#fff" /></Press>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  /* ---------- 앨범 상세 ---------- */
  if (album) {
    const gap = 3;
    const tile = Math.floor((SCREEN_W - 24 - gap * 2) / 3);
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' }}>
          <Press onPress={() => setAlbumId(null)} style={[s.circleBtn, { backgroundColor: c.chip }]}>
            <Ionicons name="chevron-back" size={20} color={c.ink} />
          </Press>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: c.ink, letterSpacing: -0.8 }}>{album.name}</Text>
            <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 1 }}>{album.photos.length}장 · {album.sub}</Text>
          </View>
        </View>

        <FlatList
          data={album.photos}
          keyExtractor={(p) => p.id}
          numColumns={3}
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: insets.bottom + 110 }}
          columnWrapperStyle={{ gap }}
          ItemSeparatorComponent={() => <View style={{ height: gap }} />}
          renderItem={({ item, index }) => {
            const fav = !!favorites[item.id];
            return (
              <Press onPress={() => setViewer({ albumId: album.id, index })} style={{ width: tile, height: tile }}>
                <Image source={item.src} style={{ width: tile, height: tile, borderRadius: 6 }} resizeMode="cover" />
                {fav ? (
                  <View style={{ position: 'absolute', right: 5, top: 5 }}>
                    <Ionicons name="heart" size={15} color="#FF4D6D" />
                  </View>
                ) : null}
              </Press>
            );
          }}
        />
      </View>
    );
  }

  /* ---------- 앨범 목록 ---------- */
  const total = allAlbums.reduce((n, a) => n + a.photos.length, 0);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 14, paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 28, fontWeight: '900', letterSpacing: -1.1, color: c.ink, marginLeft: 2 }}>사진첩</Text>
          <Press onPress={() => setAddOpen(true)} style={[s.circleBtn, { backgroundColor: c.chip }]}>
            <Ionicons name="add" size={22} color={c.ink} />
          </Press>
        </View>
        <Text style={{ fontSize: 13, color: c.muted2, marginLeft: 2, marginTop: 2 }}>
          {demo ? `둘만의 앨범 ${allAlbums.length}개 · 사진 ${total}장` : '둘만의 사진첩'}
        </Text>

        {!demo ? (
          <View style={{ marginTop: 24 }}>
            <EmptyBox icon="images-outline" title="아직 사진이 없어요" sub="커플을 연결하고 둘만의 사진을 모아 보세요" />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 14 }}>
            {allAlbums.map((a) => (
              <Press key={a.id} onPress={() => setAlbumId(a.id)} style={{ width: '48.5%', marginBottom: 12 }}>
                <View style={{ borderRadius: 22, overflow: 'hidden', aspectRatio: 1, backgroundColor: c.chip }}>
                  <Image source={a.cover} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.62)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' }} />
                  <View style={{ position: 'absolute', left: 12, right: 12, bottom: 11 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: -0.4 }}>{a.name}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11.5, fontWeight: '600', marginTop: 1 }}>{a.photos.length}장 · {a.sub}</Text>
                  </View>
                </View>
              </Press>
            ))}
          </View>
        )}
      </ScrollView>

      <Sheet visible={addOpen} onClose={() => setAddOpen(false)} title="사진 불러오기">
        <Text style={{ fontSize: 14, color: c.ink, lineHeight: 21 }}>
          실제 앱에서는 아이폰 사진 앱의 <Text style={{ fontWeight: '800' }}>공유하기 → 폭닥</Text>, 또는 앱 안에서 불러오기로 사진을 추가해요.{'\n'}
          사진의 위치 정보(EXIF)를 읽어 데이트 지도에 자동으로 핀을 찍어 줘요.
        </Text>
        <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 10, lineHeight: 19 }}>
          이 Expo Go 프로토타입에서는 사진 권한을 요청하지 않고, 데모 사진만 보여 드려요.
        </Text>
        <Btn label="닫기" onPress={() => setAddOpen(false)} style={{ marginTop: 14 }} />
      </Sheet>
    </View>
  );
}

const s = StyleSheet.create({
  circleBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  viewerNav: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
});
