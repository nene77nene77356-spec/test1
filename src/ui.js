import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Modal, KeyboardAvoidingView,
  Platform, ScrollView, TextInput,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from './store';
import { isLightColor } from './utils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* ---------- 리퀴드 글래스 ---------- */
// 미니앱 .glass: background rgba(255,255,255,.18), blur(18px) saturate(160%),
// border rgba(255,255,255,.46), shadow 0 8px 26px rgba(0,0,0,.10)
export function Glass({ children, style, intensity = 22, dark: forceDark, ...rest }) {
  const c = useTheme();
  const isDark = forceDark !== undefined ? forceDark : c.scheme === 'dark';
  const base = [
    styles.glass,
    {
      backgroundColor: isDark ? 'rgba(28,28,30,0.86)' : (Platform.OS === 'web' ? 'rgba(255,255,255,0.42)' : c.glass),
      borderColor: isDark ? 'rgba(255,255,255,0.14)' : c.glassBorder,
      shadowColor: '#000',
    },
    style,
  ];
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={intensity} tint={isDark ? 'dark' : 'light'} style={[base, { overflow: 'hidden' }]} {...rest}>
        {children}
      </BlurView>
    );
  }
  return <View style={base} {...rest}>{children}</View>;
}

/* ---------- 눌리는 애니메이션 ---------- */
export function Press({ onPress, onLongPress, onPressIn, onPressOut, children, style, disabled, hitSlop, delayLongPress, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v) => {
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };
  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={delayLongPress}
      onPressIn={() => { to(0.96); if (onPressIn) onPressIn(); }}
      onPressOut={() => { to(1); if (onPressOut) onPressOut(); }}
      disabled={disabled}
      hitSlop={hitSlop}
      style={[style, { transform: [{ scale }] }]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}

/* ---------- 카드 ---------- */
export function Card({ children, style, ...rest }) {
  const c = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: c.scheme === 'dark' ? c.cardDark : c.card,
          borderColor: c.scheme === 'dark' ? c.cardDarkBorder : c.cardBorder,
          borderWidth: 1,
          borderRadius: 24,
          padding: 18,
          shadowColor: '#000',
          shadowOpacity: 0.07,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

/* ---------- 세그먼트 컨트롤 ---------- */
// 미니앱 .seg: padding 4, radius 26, gap 2; button height 42 radius 21 font 15 700; on = black/white
export function Seg({ options, value, onChange, style, small, glass, buttonsStyle }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  const h = small ? 34 : 42;
  const inner = (
    <View
      style={[
        {
          flexDirection: 'row',
          padding: small ? 3 : 4,
          borderRadius: small ? 17 : 26,
          gap: 2,
        },
        !glass ? {
          backgroundColor: dark ? 'rgba(28,28,30,0.86)' : 'rgba(255,255,255,0.34)',
          borderWidth: 1,
          borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.55)',
        } : null,
        style,
      ]}
    >
      {options.map((o) => {
        const on = o.key === value;
        const activeBg = dark ? '#FFFFFF' : '#000000';
        const activeTxt = dark ? '#000000' : '#FFFFFF';
        return (
          <Press
            key={o.key}
            onPress={() => onChange(o.key)}
            style={{
              flex: 1,
              height: small ? 28 : h,
              borderRadius: small ? 14 : h / 2,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: small ? 10 : 4,
              backgroundColor: on ? activeBg : 'transparent',
              shadowColor: '#000', shadowOpacity: on ? 0.22 : 0, shadowRadius: 7, shadowOffset: { width: 0, height: 4 },
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: small ? 12 : 15,
                fontWeight: '700',
                letterSpacing: -0.35,
                color: on ? activeTxt : c.segText,
              }}
            >
              {o.label}
            </Text>
          </Press>
        );
      })}
    </View>
  );
  if (glass) {
    return (
      <Glass intensity={26} style={[{ borderRadius: small ? 20 : 34, padding: 2 }, buttonsStyle]}>
        {inner}
      </Glass>
    );
  }
  return inner;
}

/* ---------- 바텀 시트 ---------- */
export function Sheet({ visible, onClose, title, children, tall }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const dark = c.scheme === 'dark';
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View
            style={{
              backgroundColor: dark ? 'rgba(28,28,30,0.985)' : 'rgba(255,255,255,0.975)',
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              borderWidth: 1,
              borderColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.94)',
              paddingBottom: insets.bottom,
              height: tall ? '90%' : undefined,
              maxHeight: '90%',
              shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 26, shadowOffset: { width: 0, height: -8 },
            }}
          >
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)', marginTop: 8 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, paddingBottom: 4, paddingLeft: 20, paddingRight: 18 }}>
              <Text style={{ fontSize: 19, fontWeight: '900', letterSpacing: -0.57, color: c.ink }}>{title || ''}</Text>
              <Press onPress={onClose} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.07)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={16} color={c.ink} />
              </Press>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 20 }}
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/* ---------- 확인 팝업 ---------- */
export function Confirm({ visible, title, desc, yesLabel = '예', noLabel = '아니오', danger, onYes, onClose }) {
  const c = useTheme();
  if (!visible) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.36)' }}>
        <View style={{ width: '100%', maxWidth: 300, borderRadius: 26, backgroundColor: c.scheme === 'dark' ? 'rgba(28,28,30,0.97)' : 'rgba(255,255,255,0.96)', borderWidth: 1, borderColor: c.scheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.96)', paddingTop: 22, paddingHorizontal: 18, paddingBottom: 16, shadowColor: '#000', shadowOpacity: 0.26, shadowRadius: 27, shadowOffset: { width: 0, height: 11 } }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: c.ink, textAlign: 'center', letterSpacing: -0.4 }}>{title}</Text>
          {desc ? <Text style={{ fontSize: 13, color: c.scheme === 'dark' ? '#A1A1A6' : '#636366', marginTop: 6, textAlign: 'center', lineHeight: 19 }}>{desc}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <Press onPress={onClose} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.chip }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: c.ink }}>{noLabel}</Text>
            </Press>
            <Press onPress={() => { onClose && onClose(); onYes && onYes(); }} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: danger ? '#D70015' : c.accent }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: danger ? '#FFFFFF' : c.onAccent }}>{yesLabel}</Text>
            </Press>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- 스위치 ---------- */
export function Toggle({ value, onValueChange, disabled }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  const trackOn = dark ? '#30D158' : '#000000';
  const trackOff = dark ? 'rgba(120,120,128,0.38)' : 'rgba(0,0,0,0.16)';
  return (
    <Press
      onPress={() => !disabled && onValueChange && onValueChange(!value)}
      style={{
        width: 50, height: 30, borderRadius: 15, backgroundColor: value ? trackOn : trackOff,
        padding: 3, justifyContent: 'center', alignItems: value ? 'flex-end' : 'flex-start', flexShrink: 0, opacity: disabled ? 0.4 : 1,
      }}
    >
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } }} />
    </Press>
  );
}

/* ---------- 입력칸 ---------- */
export function Field({ style, multiline, ...rest }) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={c.muted}
      multiline={multiline}
      style={[
        {
          backgroundColor: c.fieldBg,
          borderWidth: 1,
          borderColor: focused ? c.ink : c.fieldBorder,
          borderRadius: 15,
          paddingHorizontal: 14,
          height: multiline ? undefined : 46,
          minHeight: multiline ? 84 : undefined,
          paddingVertical: multiline ? 12 : 0,
          fontSize: 15,
          color: c.ink,
          width: '100%',
        },
        style,
      ]}
      onFocus={(e) => { setFocused(true); rest.onFocus && rest.onFocus(e); }}
      onBlur={(e) => { setFocused(false); rest.onBlur && rest.onBlur(e); }}
      {...rest}
    />
  );
}

/* ---------- 기본 버튼 ---------- */
export function Btn({ label, onPress, kind = 'primary', style, small, xs, disabled, icon }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  const h = xs ? 28 : small ? 34 : 44;
  let bg = c.chip, fg = c.ink, borderColor = 'transparent', borderWidth = 0;
  if (kind === 'primary') { bg = dark ? '#FFFFFF' : '#000000'; fg = dark ? '#000000' : '#FFFFFF'; }
  if (kind === 'glass') {
    bg = dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.82)';
    fg = c.ink;
    borderColor = dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.95)';
    borderWidth = 1;
  }
  if (kind === 'danger') { bg = dark ? 'rgba(255,69,58,0.18)' : '#FFF0EF'; fg = dark ? '#FF453A' : '#C0392B'; }
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      style={[{ height: h, paddingHorizontal: xs ? 10 : small ? 13 : 18, borderRadius: h / 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderColor, borderWidth, opacity: disabled ? 0.4 : 1 }, style]}
    >
      {icon ? <Ionicons name={icon} size={small ? 14 : 18} color={fg} style={{ marginRight: 5 }} /> : null}
      <Text style={{ fontSize: xs ? 12 : small ? 13 : 15, fontWeight: '700', letterSpacing: -0.3, color: fg }}>{label}</Text>
    </Press>
  );
}

/* ---------- 칩 ---------- */
export function Chip({ label, on, onPress, style, ghost }) {
  const c = useTheme();
  const dark = c.scheme === 'dark';
  return (
    <Press
      onPress={onPress}
      style={[
        {
          height: 34, paddingHorizontal: 14, borderRadius: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
          backgroundColor: on ? (dark ? '#FFFFFF' : '#000000') : (dark ? 'rgba(44,44,46,0.90)' : 'rgba(255,255,255,0.72)'),
          borderWidth: 1,
          borderColor: on ? (dark ? '#FFFFFF' : '#000000') : (dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)'),
          shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 7, shadowOffset: { width: 0, height: 4 },
        },
        ghost ? { borderStyle: 'dashed', backgroundColor: 'rgba(255,255,255,0.5)', borderColor: 'rgba(0,0,0,0.25)' } : null,
        style,
      ]}
    >
      <Text style={{ fontSize: 13.5, fontWeight: '700', color: on ? (dark ? '#000000' : '#FFFFFF') : c.ink }}>{label}</Text>
    </Press>
  );
}

/* ---------- 색 swatch ---------- */
export function Swatch({ color, selected, onPress, size = 30, style }) {
  const c = useTheme();
  return (
    <Press
      onPress={onPress}
      style={[{
        width: size, height: size, borderRadius: size * 0.34, backgroundColor: color || '#FFFFFF',
        borderWidth: selected ? 3 : 1,
        borderColor: selected ? (c.scheme === 'dark' ? '#FFFFFF' : '#000000') : 'rgba(0,0,0,0.14)',
        alignItems: 'center', justifyContent: 'center', marginRight: 8, marginBottom: 8,
      }, style]}
    >
      {selected ? <Ionicons name="checkmark" size={Math.round(size * 0.5)} color={isLightColor(color || '#FFFFFF') ? '#000' : '#fff'} /> : null}
    </Press>
  );
}

/* ---------- 토스트 (상단, 미니앱과 동일) ---------- */
export function ToastHost() {
  const { toastMsg } = useApp();
  const c = useTheme();
  const insets = useSafeAreaInsets();
  if (!toastMsg) return null;
  const dark = c.scheme === 'dark';
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: insets.top + 64, alignItems: 'center', zIndex: 999 }}>
      <View style={{ backgroundColor: dark ? 'rgba(255,255,255,0.94)' : 'rgba(18,18,22,0.90)', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 99, borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.14)', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, maxWidth: '86%' }}>
        <Text style={{ color: dark ? '#111111' : '#FFFFFF', fontWeight: '700', fontSize: 13.5, letterSpacing: -0.27, textAlign: 'center' }}>{toastMsg}</Text>
      </View>
    </View>
  );
}

/* ---------- 빈 상태 ---------- */
export function Empty({ text }) {
  const c = useTheme();
  return <View style={{ paddingVertical: 26, paddingHorizontal: 14, alignItems: 'center' }}><Text style={{ color: c.muted2, fontSize: 13.5, fontWeight: '600', textAlign: 'center' }}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  glass: {
    borderWidth: 1,
    shadowOpacity: 0.10,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
});
