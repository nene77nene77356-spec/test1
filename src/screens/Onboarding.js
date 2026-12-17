import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp, useTheme } from '../store';
import { Glass, Press, Seg, Toggle, Field, Btn, Card } from '../ui';

export default function Onboarding() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { enter, toast, demo, couple } = useApp();
  const [step, setStep] = useState('welcome'); // welcome | email | invite
  const [demoOn, setDemoOn] = useState(true);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const dark = c.scheme === 'dark';
  const grad = dark ? ['#0A0A0B', '#1B1B1F'] : ['#FFFFFF', '#E7EAF0'];

  const bump = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) { /* noop */ }
  };

  const emailSubmit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast('이메일 주소를 확인해 주세요');
      return;
    }
    if (password.trim().length < 4) {
      toast('비밀번호를 4자 이상 입력해 주세요');
      return;
    }
    bump();
    toast(mode === 'login' ? '로그인했어요 (데모)' : '계정을 만들었어요 (데모)');
    setStep('invite');
  };

  const codeSubmit = () => {
    const v = code.trim().toUpperCase();
    if (v.length < 6) {
      toast('초대 코드는 6자 이상이에요');
      return;
    }
    bump();
    enter(demoOn);
    toast(demoOn ? '연결 완료! 데모 데이터로 들어가요' : '연결 완료! 빈 화면으로 시작해요');
  };

  const DemoCard = () => (
    <Glass style={s.demoCard}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={[s.demoTitle, { color: c.ink }]}>데모 데이터로 미리보기</Text>
        <Text style={[s.demoSub, { color: c.muted2 }]}>
          켜면 가상의 커플 데이터(기차표·사진·채팅)로 채워진 화면을, 끄면 텅 빈 시작 화면을 볼 수 있어요.
        </Text>
      </View>
      <Toggle value={demoOn} onValueChange={(v) => { bump(); setDemoOn(v); }} />
    </Glass>
  );

  /* ---------- 1단계: 환영 ---------- */
  if (step === 'welcome') {
    return (
      <View style={{ flex: 1 }}>
        <LinearGradient colors={grad} style={StyleSheet.absoluteFill} />
        <View style={[s.blob, { backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)', top: -90, right: -70 }]} />
        <View style={[s.blob, { backgroundColor: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.035)', bottom: 120, left: -90, width: 260, height: 260, borderRadius: 130 }]} />
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 28, paddingHorizontal: 22 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ alignItems: 'center', marginBottom: 26 }}>
            <View style={[s.logo, { backgroundColor: c.accent }]}>
              <Ionicons name="heart" size={34} color={c.onAccent} />
            </View>
            <Text style={[s.brand, { color: c.ink }]}>폭닥</Text>
            <Text style={[s.tagline, { color: c.muted2 }]}>우리 둘만의 비밀 공간 · 포켓 속 폭닥</Text>
          </View>

          <DemoCard />
          <View style={{ height: 14 }} />

          <Press onPress={() => { bump(); setStep('invite'); }} style={[s.authBtn, { backgroundColor: '#000000', borderColor: '#000000' }]}>
            <Ionicons name="logo-apple" size={20} color="#FFFFFF" />
            <Text style={[s.authTxt, { color: '#FFFFFF' }]}>Apple로 계속하기</Text>
          </Press>

          <Press onPress={() => { bump(); setStep('invite'); }} style={[s.authBtn, { backgroundColor: '#FEE500', borderColor: '#FEE500' }]}>
            <Ionicons name="chatbubble-ellipses" size={19} color="#191600" />
            <Text style={[s.authTxt, { color: '#191600' }]}>카카오로 계속하기</Text>
          </Press>

          <Press onPress={() => { bump(); setStep('email'); }} style={[s.authBtn, { backgroundColor: c.glass, borderColor: c.glassBorder }]}>
            <Ionicons name="mail-outline" size={19} color={c.ink} />
            <Text style={[s.authTxt, { color: c.ink }]}>이메일로 계속하기</Text>
          </Press>

          <View style={{ flex: 1, minHeight: 24 }} />

          <Press onPress={() => { bump(); enter(demoOn); }} style={{ alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ fontSize: 14.5, fontWeight: '800', color: c.ink, textDecorationLine: 'underline', letterSpacing: -0.3 }}>
              미리보기 바로 들어가기 →
            </Text>
          </Press>
          <Text style={{ textAlign: 'center', fontSize: 11.5, color: c.muted, lineHeight: 17 }}>
            Expo Go 프로토타입 · Apple Developer 없이 미리 만져 보는 데모 버전이에요
          </Text>
        </ScrollView>
      </View>
    );
  }

  /* ---------- 2단계: 이메일 ---------- */
  if (step === 'email') {
    return (
      <View style={{ flex: 1 }}>
        <LinearGradient colors={grad} style={StyleSheet.absoluteFill} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: insets.bottom + 28, paddingHorizontal: 22 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Press onPress={() => setStep('welcome')} style={[s.roundBtn, { backgroundColor: c.chip }]}>
              <Ionicons name="chevron-back" size={20} color={c.ink} />
            </Press>

            <Text style={[s.h1, { color: c.ink, marginTop: 22 }]}>이메일로 시작하기</Text>
            <Text style={[s.h1sub, { color: c.muted2 }]}>내 계정으로 로그인하거나 새로 가입해요.</Text>

            <Seg
              options={[{ key: 'login', label: '로그인' }, { key: 'signup', label: '회원가입' }]}
              value={mode}
              onChange={setMode}
              style={{ marginTop: 18, marginBottom: 14 }}
            />

            <Text style={[s.fieldLabel, { color: c.muted2 }]}>이메일</Text>
            <Field
              value={email}
              onChangeText={setEmail}
              placeholder="hello@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              style={{ marginBottom: 12 }}
            />
            <Text style={[s.fieldLabel, { color: c.muted2 }]}>비밀번호</Text>
            <Field
              value={password}
              onChangeText={setPassword}
              placeholder="4자 이상"
              secureTextEntry
              autoCapitalize="none"
              style={{ marginBottom: 18 }}
            />

            <Btn label={mode === 'login' ? '로그인' : '가입하고 시작하기'} onPress={emailSubmit} />
            <Press onPress={() => setStep('invite')} style={{ alignItems: 'center', paddingVertical: 14 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: c.muted2 }}>건너뛰고 초대 코드 화면으로 →</Text>
            </Press>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  /* ---------- 3단계: 커플 연결 ---------- */
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={grad} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: insets.bottom + 28, paddingHorizontal: 22 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Press onPress={() => setStep('welcome')} style={[s.roundBtn, { backgroundColor: c.chip }]}>
            <Ionicons name="chevron-back" size={20} color={c.ink} />
          </Press>

          <Text style={[s.h1, { color: c.ink, marginTop: 22 }]}>우리의 초대 코드를 연결해요</Text>
          <Text style={[s.h1sub, { color: c.muted2 }]}>
            상대가 보낸 초대 코드를 입력하면 둘만의 공간이 열려요.
          </Text>

          <Card style={{ marginTop: 18 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: c.muted2 }}>내 초대 코드</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <Text style={{ fontSize: 24, fontWeight: '900', letterSpacing: 1.5, color: c.ink }}>{couple.code}</Text>
              <Press onPress={() => { toast('초대 코드를 복사했어요 (데모)'); }} style={{ padding: 8, borderRadius: 12, backgroundColor: c.chip }}>
                <Ionicons name="copy-outline" size={18} color={c.ink} />
              </Press>
            </View>
            <Text style={{ fontSize: 11.5, color: c.muted, marginTop: 6 }}>1회용 · 24시간 유효 · 재발급하면 기존 코드는 바로 사라져요</Text>
          </Card>

          <Text style={[s.fieldLabel, { color: c.muted2, marginTop: 16 }]}>받은 초대 코드</Text>
          <Field
            value={code}
            onChangeText={setCode}
            placeholder="예) POKDAK-4X9Q"
            autoCapitalize="characters"
            autoCorrect={false}
            style={{ marginBottom: 12 }}
          />
          <Btn label="연결하기" onPress={codeSubmit} />

          <View style={{ height: 16 }} />
          <DemoCard />

          <Press onPress={() => { bump(); enter(demoOn); }} style={[s.authBtn, { backgroundColor: c.accent, borderColor: c.accent, marginTop: 14 }]}>
            <Text style={[s.authTxt, { color: c.onAccent }]}>미리보기 바로 들어가기 →</Text>
          </Press>
          <Press onPress={() => { bump(); enter(false); }} style={[s.authBtn, { backgroundColor: c.glass, borderColor: c.glassBorder }]}>
            <Text style={[s.authTxt, { color: c.ink }]}>나중에 할게요 (빈 화면으로 시작)</Text>
          </Press>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  blob: { position: 'absolute', width: 240, height: 240, borderRadius: 120 },
  logo: { width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  brand: { fontSize: 40, fontWeight: '900', letterSpacing: -2 },
  tagline: { fontSize: 13.5, fontWeight: '600', marginTop: 6, letterSpacing: -0.3 },
  demoCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 22,
  },
  demoTitle: { fontSize: 14.5, fontWeight: '800', letterSpacing: -0.3 },
  demoSub: { fontSize: 11.5, lineHeight: 16.5, marginTop: 3 },
  authBtn: {
    height: 52, borderRadius: 26, borderWidth: 1, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10,
  },
  authTxt: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  roundBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  h1sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '800', marginBottom: 6, marginLeft: 4 },
});
