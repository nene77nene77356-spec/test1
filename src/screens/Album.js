import React, { useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, useWindowDimensions, Modal, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../store';
import { Glass, Press, Sheet, Confirm, Btn, Field, Empty } from '../ui';
import { IMG, TILE_IMG, TILE_CAPTION } from '../data';
import { fmtShort, uid } from '../utils';

export default function AlbumScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { width: winW } = useWindowDimensions();
  const { albums, photos, addAlbum, deleteAlbums, addPhoto, addPhotos, deletePhotos, visited, addShare, toast, addPhotoCount } = app;

  const [albumId, setAlbumId] = useState(null);
  const [gridSel, setGridSel] = useState(null); // null | array
  const [sel, setSel] = useState(null); // photo select
  const [confirm, setConfirm] = useState(null); // {title, desc, yes, onYes}
  const [sheet, setSheet] = useState(null);
  const [newName, setNewName] = useState('');
  const [viewer, setViewer] = useState(null); // {items:[...], idx}

  const album = albumId ? albums.find((a) => a.id === albumId) : null;
  const photoCount = (a) => (a.base || 0) + photos.filter((p) => p.album === a.id).length;
  const latestPhoto = (a) => photos.find((p) => p.album === a.id);
  const visitedCount = Object.values(visited).filter(Boolean).length;

  const openAlbum = (a) => { setAlbumId(a.id); setSel(null); };
  const back = () => { setAlbumId(null); setSel(null); };

  const albumItems = useMemo(() => {
    if (!album) return [];
    const stored = photos.filter((p) => p.album === album.id).map((p) => ({
      id: p.id, stored: true, img: TILE_IMG[p.tile] || IMG.albumPohang, caption: p.caption || '', date: p.date, regionName: '',
    }));
    const base = (album.tiles || []).map((name, i) => ({
      id: `base_${album.id}_${i}`, stored: false, img: TILE_IMG[name], caption: TILE_CAPTION[name] || '',
    }));
    return [...stored, ...base];
  }, [album, photos]);

  if (albumId && album) {
    // ---------- 앨범 상세 ----------
    const selOn = Array.isArray(sel);
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <ScrollView
          contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 14, paddingBottom: (selOn ? 160 : 110) + insets.bottom }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Press onPress={back}>
              <Glass style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="chevron-back" size={20} color={c.ink} />
              </Glass>
            </Press>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 23, fontWeight: '900', letterSpacing: -0.8, color: c.ink }} numberOfLines={1}>{album.name}</Text>
              <Text style={{ fontSize: 12.5, color: c.muted2, fontWeight: '600' }}>항목 {photoCount(album)}개 · {photos.filter((p) => p.album === album.id).length ? `최근 추가 ${photos.filter((p) => p.album === album.id).length}개` : (album.custom ? '새 앨범' : '기본 앨범')}</Text>
            </View>
            <Btn label="삭제" small kind="glass" onPress={() => setConfirm({ title: '앨범을 삭제할까요?', desc: '이 앨범이 목록에서 삭제됩니다.', yes: '예', danger: true, onYes: () => { deleteAlbums([album.id]); setAlbumId(null); toast('앨범을 삭제했어요'); } })} />
            <Btn label="＋ 추가" small kind="glass" onPress={() => setSheet('add')} />
          </View>

          {albumItems.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
              {albumItems.map((it, idx) => {
                const key = `${it.stored ? 'id' : 'base'}:${it.id}`;
                const chk = selOn && sel.includes(key);
                return (
                  <Press
                    key={it.id}
                    onPress={() => {
                      if (selOn) { setSel((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]); }
                      else setViewer({ items: albumItems, idx });
                    }}
                    onLongPress={() => { if (!selOn) setSel([key]); }}
                    delayLongPress={420}
                    style={{ width: '48.5%', aspectRatio: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: '#DDDDDD', shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 7, shadowOffset: { width: 0, height: 4 } }}
                  >
                    <Image source={it.img} style={StyleSheet.absoluteFill} resizeMode="cover" />
                    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 18, paddingBottom: 8, paddingHorizontal: 10, backgroundColor: 'rgba(0,0,0,0.32)' }}>
                      <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' }}>{it.stored ? `${fmtShort(it.date)}${it.regionName ? ` · ${it.regionName}` : ''}` : it.caption}</Text>
                    </View>
                    {selOn ? (
                      <View style={{ position: 'absolute', top: 8, left: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: chk ? '#007AFF' : 'rgba(255,255,255,0.78)', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                        {chk ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
                      </View>
                    ) : null}
                  </Press>
                );
              })}
            </View>
          ) : <Empty text="아직 사진이나 동영상이 없어요. ＋ 추가로 올려 보세요!" />}
          <Text style={{ textAlign: 'center', color: c.muted2, fontSize: 12, marginTop: 12, lineHeight: 17 }}>사진을 꾹 누르면 여러 장 선택해 채팅방에 보낼 수 있어요</Text>
        </ScrollView>

        {selOn ? (
          <Glass style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 88, borderRadius: 24, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink, marginRight: 'auto' }}>{sel.length}장 선택됨</Text>
            <Btn label="💬 채팅방에 보내기" small onPress={() => { toast(`${sel.length}장을 채팅방으로 보낼 준비가 됐어요`); addShare({ kind: 'memo', title: '사진 공유', sub: `${sel.length}장` }); setSel(null); }} />
            <Btn label="취소" small kind="glass" onPress={() => setSel(null)} />
          </Glass>
        ) : null}

        {/* 전체 화면 뷰어 */}
        <PhotoViewer
          viewer={viewer}
          onClose={() => setViewer(null)}
          onChangeIdx={(idx) => setViewer((v) => v ? { ...v, idx } : v)}
          onDelete={(item) => {
            if (item.stored) { deletePhotos([item.id]); setViewer(null); toast('사진을 삭제했어요'); }
            else toast('기본 앨범 사진은 앨범에서 삭제할 수 없어요');
          }}
        />

        <Sheet visible={sheet === 'add'} onClose={() => setSheet(null)} title="사진 추가">
          <Btn label="📷 포항 바다 사진 추가" onPress={() => { addPhoto(album.id, 'album-pohang'); setSheet(null); toast('사진을 추가했어요'); }} />
          <Btn label="🍝 맛집 사진 추가" kind="glass" onPress={() => { addPhoto(album.id, 'album-food'); setSheet(null); toast('사진을 추가했어요'); }} style={{ marginTop: 8 }} />
        </Sheet>

        <Confirm visible={!!confirm} {...(confirm || {})} onClose={() => setConfirm(null)} />
      </View>
    );
  }

  // ---------- 앨범 그리드 ----------
  const selOn = Array.isArray(gridSel);
  const w = Math.min(winW, 480);
  const cardW = (w - 28 - 12) / 2;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 14, paddingBottom: (selOn ? 160 : 112) + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <Glass intensity={24} style={{ borderRadius: 28, paddingVertical: 20, paddingHorizontal: 20, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 30, fontWeight: '900', letterSpacing: -1.35, color: c.ink }}>사진첩</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Btn label={selOn ? '완료' : '선택'} small kind="glass" onPress={() => setGridSel(selOn ? null : [])} style={{ height: 40, borderRadius: 20 }} />
            <Btn label="＋ 앨범 추가" small kind="glass" onPress={() => { setNewName(''); setSheet('album'); }} style={{ height: 40, borderRadius: 20 }} />
          </View>
        </Glass>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {albums.map((a) => {
            const latest = latestPhoto(a);
            const cover = latest ? (TILE_IMG[latest.tile] || IMG.albumPohang) : a.cover;
            const chk = selOn && gridSel.includes(a.id);
            return (
              <Press
                key={a.id}
                onPress={() => {
                  if (selOn) setGridSel((prev) => prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id]);
                  else openAlbum(a);
                }}
                onLongPress={() => { if (!selOn) setGridSel([a.id]); }}
                delayLongPress={420}
                style={{ width: cardW }}
              >
                <Glass style={{ borderRadius: 24, paddingTop: 9, paddingHorizontal: 9, paddingBottom: 13 }}>
                  <View style={{ position: 'relative' }}>
                    {cover ? (
                      <Image source={cover} style={{ width: '100%', aspectRatio: 1.12, borderRadius: 17, backgroundColor: '#E2E2E7' }} resizeMode="cover" />
                    ) : (
                      <View style={{ width: '100%', aspectRatio: 1.12, borderRadius: 17, backgroundColor: '#ECECF0', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 34 }}>📷</Text>
                      </View>
                    )}
                    {selOn ? (
                      <View style={{ position: 'absolute', top: 7, left: 7, width: 24, height: 24, borderRadius: 12, backgroundColor: chk ? '#007AFF' : 'rgba(255,255,255,0.85)', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                        {chk ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
                      </View>
                    ) : null}
                  </View>
                  <Text style={{ fontSize: 17, fontWeight: '800', letterSpacing: -0.5, color: c.ink, marginTop: 10, marginHorizontal: 4 }} numberOfLines={1}>{a.name}</Text>
                  <Text style={{ fontSize: 13.5, fontWeight: '600', color: c.muted2, marginTop: 2, marginHorizontal: 4 }}>{photoCount(a)}</Text>
                </Glass>
              </Press>
            );
          })}
        </View>

        <Press onPress={() => toast('EXIF 지도 색칠은 사진 위치 정보로 자동 색칠돼요')}>
          <Glass intensity={24} style={{ borderRadius: 24, paddingVertical: 15, paddingHorizontal: 16, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: 15, backgroundColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 26 }}>🗺️</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15.5, fontWeight: '800', letterSpacing: -0.4, color: c.ink }}>EXIF 지도 자동 색칠</Text>
              <Text style={{ fontSize: 12.5, color: c.muted2, marginTop: 1 }}>{visitedCount}개 지역 완료</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.muted} />
          </Glass>
        </Press>
        <Text style={{ textAlign: 'center', color: c.muted2, fontSize: 12, marginTop: 10, lineHeight: 17 }}>앨범을 꾹 누르거나 선택을 눌러 여러 개를 삭제할 수 있어요</Text>
      </ScrollView>

      {selOn ? (
        <Glass style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 88, borderRadius: 24, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 13.5, fontWeight: '800', color: c.ink, marginRight: 'auto' }}>{gridSel.length}개 선택됨</Text>
          <Btn label="🗑️ 삭제" small kind="glass" onPress={() => {
            if (!gridSel.length) { toast('삭제할 앨범을 먼저 선택해 주세요'); return; }
            setConfirm({ title: '앨범을 삭제할까요?', desc: `선택한 ${gridSel.length}개의 앨범이 목록에서 삭제됩니다.`, yes: '예', danger: true, onYes: () => { deleteAlbums(gridSel); setGridSel(null); toast('앨범을 삭제했어요'); } });
          }} />
          <Btn label="취소" small kind="glass" onPress={() => setGridSel(null)} />
        </Glass>
      ) : null}

      <Sheet visible={sheet === 'album'} onClose={() => setSheet(null)} title="새 앨범">
        <Text style={{ fontSize: 12.5, fontWeight: '700', color: c.muted2, marginBottom: 6 }}>앨범 이름</Text>
        <Field value={newName} onChangeText={setNewName} placeholder="예: 제주 여행" />
        <Btn label="앨범 만들기" onPress={() => {
          if (!newName.trim()) { toast('앨범 이름을 입력해 주세요'); return; }
          addAlbum(newName.trim()); setSheet(null); setNewName(''); toast('새 앨범을 만들었어요');
        }} style={{ marginTop: 14 }} />
      </Sheet>

      <Confirm visible={!!confirm} {...(confirm || {})} onClose={() => setConfirm(null)} />
    </View>
  );
}

/* ---------- 전체 화면 사진 뷰어 ---------- */
function PhotoViewer({ viewer, onClose, onChangeIdx, onDelete }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [menu, setMenu] = useState(false);
  const scrollRef = useRef(null);
  const { width, height } = useWindowDimensions();
  if (!viewer) return null;
  const { items, idx } = viewer;
  const cur = items[idx];

  const onScroll = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== idx) onChangeIdx(i);
  };

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#0B0B0D' }}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: idx * width, y: 0 }}
          onMomentumScrollEnd={onScroll}
          style={{ flex: 1 }}
        >
          {items.map((it) => (
            <View key={it.id} style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
              <Image source={it.img} style={{ width, height: height * 0.8 }} resizeMode="contain" />
            </View>
          ))}
        </ScrollView>

        {/* 상단 바 */}
        <View style={{ position: 'absolute', top: insets.top + 10, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Press onPress={onClose} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(28,28,30,0.6)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="close" size={20} color="#FFFFFF" />
          </Press>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>{idx + 1} / {items.length}</Text>
          <Press onPress={() => setMenu((v) => !v)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(28,28,30,0.6)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#FFFFFF" />
          </Press>
        </View>

        {menu ? (
          <View style={{ position: 'absolute', top: insets.top + 58, right: 12, width: 170, borderRadius: 18, backgroundColor: 'rgba(252,252,253,0.97)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', padding: 4, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, zIndex: 30 }}>
            <Press onPress={() => { setMenu(false); onDelete(cur); }} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14.5, fontWeight: '600', color: '#D70015' }}>삭제</Text>
              <Ionicons name="trash-outline" size={16} color="#D70015" />
            </Press>
            <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.06)' }} />
            <Press onPress={() => { setMenu(false); onClose(); }} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14.5, fontWeight: '600', color: '#111111' }}>닫기</Text>
              <Ionicons name="close" size={16} color="#111111" />
            </Press>
          </View>
        ) : null}

        {/* 하단 캡션 */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 24, alignItems: 'center', paddingHorizontal: 20 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>{cur.stored ? (cur.date ? fmtShort(cur.date) : '사진') : (cur.caption || '사진')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 3 }}>좌우로 넘겨서 다른 사진 보기</Text>
        </View>
      </View>
    </Modal>
  );
}
