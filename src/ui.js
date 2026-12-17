import React, { useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Modal, KeyboardAvoidingView,
  Platform, ScrollView, Switch, TextInput,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from './store';
import { isLightColor } from './utils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* ---------- 리퀴드 글래스 ---------- */
export function Glass({ children, style, intensity = 22, ...rest }) {
  const c = useTheme();
  const isDark = c.scheme === 'dark';
  const base = [
    styles.glass,
    {
      backgroundColor: c.glass,
      borderColor: c.glassBorder,
      shadowColor: c.shadowColor,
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
export function Press({ onPress, onLongPress, onPressIn, onPressOut, children, style, disabled, hitSlop, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v) => {
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 28, bounciness: 7 }).start();
  };
  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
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
          backgroundColor: c.card,
          borderColor: c.cardBorder,
          borderWidth: 1,
          borderRadius: 24,
          padding: 16,
          shadowColor: c.shadowColor,
          shadowOpacity: 0.08,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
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
export function Seg({ options, value, onChange, style, size = 'md' }) {
  const c = useTheme();
  const h = size === 'sm' ? 32 : 44;
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          height: h + 8,
          borderRadius: (h + 8) / 2,
          padding: 4,
          backgroundColor: c.glassSoft,
          borderWidth: 1,
          borderColor: c.glassBorder,
        },
        style,
      ]}
    >
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Press
            key={o.key}
            onPress={() => onChange(o.key)}
            style={{
              flex: 1,
              height: h,
              borderRadius: h / 2,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
              backgroundColor: on ? c.accent : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: size === 'sm' ? 12 : 14.5,
                fontWeight: '800',
                letterSpacing: -0.4,
                color: on ? c.onAccent : c.ink,
              }}
            >
              {o.label}
            </Text>
          </Press>
        );
      })}
    </View>
  );
}

/* ---------- 바텀 시트 ---------- */
export function Sheet({ visible, onClose, title, children, maxHeight }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View
            style={{
              backgroundColor: c.sheet,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              borderWidth: 1,
              borderColor: c.glassBorder,
              paddingHorizontal: 18,
              paddingTop: 10,
              paddingBottom: insets.bottom + 18,
              maxHeight: maxHeight || '86%',
            }}
          >
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.line2, marginBottom: 12 }} />
            {title ? (
              <Text style={{ fontSize: 20, fontWeight: '900', letterSpacing: -0.6, color: c.ink, marginBottom: 10 }}>{title}</Text>
            ) : null}
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/* ---------- 색 swatch ---------- */
export function Swatch({ color, selected, onPress, size = 30 }) {
  const c = useTheme();
  return (
    <Press
      onPress={onPress}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: selected ? 3 : 1,
        borderColor: selected ? (c.scheme === 'dark' ? '#FFFFFF' : '#000000') : c.line2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
        marginBottom: 8,
      }}
    >
      {selected ? <Ionicons name="checkmark" size={14} color={isLightColor(color) ? '#000' : '#fff'} /> : null}
    </Press>
  );
}

/* ---------- 설정 행 ---------- */
export function SettingRow({ icon, label, sub, right, onPress, last }) {
  const c = useTheme();
  const inner = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 13,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: c.line,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 34, height: 34, borderRadius: 11, backgroundColor: c.chip,
            alignItems: 'center', justifyContent: 'center', marginRight: 12,
          }}
        >
          <Ionicons name={icon} size={18} color={c.ink} />
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.ink, letterSpacing: -0.3 }}>{label}</Text>
        {sub ? <Text style={{ fontSize: 12, color: c.muted2, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right !== undefined ? right : (
        onPress ? <Ionicons name="chevron-forward" size={17} color={c.muted} /> : null
      )}
    </View>
  );
  if (onPress) {
    return <Press onPress={onPress} style={{ paddingHorizontal: 2 }}>{inner}</Press>;
  }
  return inner;
}

/* ---------- 스위치 ---------- */
export function Toggle({ value, onValueChange }) {
  const c = useTheme();
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: c.line2, true: c.accent }}
      thumbColor={c.scheme === 'dark' ? '#0A0A0B' : '#FFFFFF'}
      ios_backgroundColor={c.line2}
    />
  );
}

/* ---------- 입력칸 ---------- */
export function Field({ style, ...rest }) {
  const c = useTheme();
  return (
    <TextInput
      placeholderTextColor={c.muted}
      style={[
        {
          backgroundColor: c.inputBg,
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 16,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 15.5,
          color: c.ink,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/* ---------- 기본 버튼 ---------- */
export function Btn({ label, onPress, kind = 'primary', style, icon, small, disabled }) {
  const c = useTheme();
  const primary = kind === 'primary';
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          height: small ? 40 : 52,
          paddingHorizontal: small ? 14 : 20,
          borderRadius: small ? 14 : 26,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: primary ? c.accent : c.chip,
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={primary ? c.onAccent : c.ink} style={{ marginRight: 6 }} /> : null}
      <Text style={{ fontSize: small ? 14 : 16, fontWeight: '800', letterSpacing: -0.3, color: primary ? c.onAccent : c.ink }}>{label}</Text>
    </Press>
  );
}

/* ---------- 빈 상태 ---------- */
export function EmptyBox({ icon = 'sparkles-outline', title, sub }) {
  const c = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 16 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.chip, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
        <Ionicons name={icon} size={24} color={c.muted} />
      </View>
      <Text style={{ fontSize: 15.5, fontWeight: '800', color: c.ink, letterSpacing: -0.3 }}>{title}</Text>
      {sub ? <Text style={{ fontSize: 13, color: c.muted2, marginTop: 4, textAlign: 'center', lineHeight: 19 }}>{sub}</Text> : null}
    </View>
  );
}

/* ---------- 토스트 ---------- */
export function ToastHost() {
  const { toastMsg } = useApp();
  const c = useTheme();
  if (!toastMsg) return null;
  const dark = c.scheme === 'dark';
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 104, alignItems: 'center', zIndex: 900 }}>
      <View style={{ backgroundColor: dark ? '#FFFFFF' : '#111111', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }}>
        <Text style={{ color: dark ? '#000' : '#fff', fontWeight: '700', fontSize: 13.5 }}>{toastMsg}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderWidth: 1,
    shadowOpacity: 0.10,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
});
