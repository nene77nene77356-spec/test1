import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, ScrollView, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useTheme } from '../store';
import { Glass, Press, Btn, Field, Toggle, Sheet } from '../ui';
import { IMG } from '../data';

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { enter, toast } = app;
  const [step, setStep] = useState('welcome'); // welcome | email | invite
  const [demo, setDemo] = useState(true);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [sheet, setSheet] = useState(null);

  const go = (next) => setStep(next);

  const finish = (withDemo) => {
    enter(withDemo);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#E8EDF3' }}>
      <LinearGradient colors={['#F7F9FC', '#DDE3EC']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={{ position: 'absolute', top: -80, right: -60, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.55)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', bottom: -100, left: -80, width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.45)' }} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 30, paddingHorizontal: 22, paddingBottom: insets.bottom + 26 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 로고 */}
          <View style={{ alignItems: 'center', marginBottom: 22 }}>
            <Glass intensity={26} style={{ width: 92, height: 92, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <Ionicons name="heart" size={44} color="#000000" />
            </Glass>
            <Text style={{ fontSize: 34, fontWeight: '900', letterSpacing: -1.4, color: '#000000' }}>폭닥</Text>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#6B6B70', marginTop: 5, letterSpacing: -0.3 }}>둘만의 공간을 조용히 채우는 커플 앱</Text>
          </View>

          {step === 'welcome' ? (
            <View>
              <Glass intensity={24} style={{ borderRadius: 28, padding: 18, marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                  <Image source={IMG.avatarPartner} style={[s.tinyAv, { zIndex: 2 }]} />
                  <Image source={IMG.avatarMe} style={[s.tinyAv, { marginLeft: -14, zIndex: 1 }]} />
                </View>
                <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '800', letterSpacing: -0.4, color: '#000000', marginTop: 10 }}>우주 🩷 선영</Text>
                <Text style={{ textAlign: 'center', fontSize: 12.5, color: '#6B6B70', marginTop: 3 }}>함께한 지 344일째 · 다음 만남 D-1</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 }}>
                  {['사진첩', '데이트 지도', '채팅'].map((t) => (
                    <View key={t} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.06)' }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#000000' }}>{t}</Text>
                    </View>
                  ))}
                </View>
              </Glass>

              <Btn label="Apple로 계속하기" onPress={() => { finish(demo); }} icon="logo-apple" style={{ height: 50, marginBottom: 9 }} />
              <Btn label="카카오로 계속하기" onPress={() => { finish(demo); }} kind="glass" style={{ height: 50, marginBottom: 9, backgroundColor: '#FEE500', borderColor: '#FEE500' }} />
              <Btn label="이메일로 계속하기" onPress={() => go('email')} kind="glass" style={{ height: 50 }} />

              <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.08)', marginVertical: 16 }} />

              <Glass intensity={22} style={{ borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14.5, fontWeight: '700', color: '#000000' }}>데모 데이터로 미리보기</Text>
                  <Text style={{ fontSize: 12, color: '#6B6B70', marginTop: 2, lineHeight: 16 }}>켜면 예시 기차표·메모·대화가 채워져요. 끄면 빈 화면으로 시작해요.</Text>
                </View>
                <Toggle value={demo} onValueChange={setDemo} />
              </Glass>

              <Press onPress={() => finish(demo)} style={{ marginTop: 14, alignItems: 'center', paddingVertical: 10 }}>
                <Text style={{ fontSize: 14.5, fontWeight: '800', color: '#000000', letterSpacing: -0.3 }}>미리보기 바로 들어가기 →</Text>
              </Press>
            </View>
          ) : null}

          {step === 'email' ? (
            <View>
              <Glass intensity={24} style={{ borderRadius: 28, padding: 18 }}>
                <Text style={{ fontSize: 20, fontWeight: '900', letterSpacing: -0.6, color: '#000000', marginBottom: 2 }}>이메일로 계속하기</Text>
                <Text style={{ fontSize: 12.5, color: '#6B6B70', marginBottom: 12, lineHeight: 17 }}>데모 프로토타입이라 실제 계정은 만들어지지 않아요.</Text>
                <Text style={s.lbl}>이메일</Text>
                <Field value={email} onChangeText={setEmail} placeholder="name@example.com" autoCapitalize="none" keyboardType="email-address" />
                <Text style={s.lbl}>비밀번호</Text>
                <Field value={pw} onChangeText={setPw} placeholder="6자 이상" secureTextEntry />
                <Btn label="로그인 · 회원가입" onPress={() => { if (!email.includes('@')) { toast('이메일을 확인해 주세요'); return; } go('invite'); }} style={{ marginTop: 16 }} />
                <Btn label="뒤로" kind="glass" onPress={() => go('welcome')} style={{ marginTop: 8 }} />
              </Glass>
            </View>
          ) : null}

          {step === 'invite' ? (
            <View>
              <Glass intensity={24} style={{ borderRadius: 28, padding: 18 }}>
                <Text style={{ fontSize: 20, fontWeight: '900', letterSpacing: -0.6, color: '#000000' }}>💌 커플 초대 코드</Text>
                <Text style={{ fontSize: 12.5, color: '#6B6B70', marginTop: 4, lineHeight: 18 }}>상대가 보낸 <Text style={{ fontWeight: '800', color: '#000000' }}>커플 초대 코드</Text>를 입력하면 바로 연결돼요. 초대 코드는 24시간 유효 · 1회용이에요.</Text>
                <Text style={s.lbl}>상대의 초대 코드</Text>
                <Field value={code} onChangeText={setCode} placeholder="예: WOJU-1208" autoCapitalize="characters" />
                <View style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.05)', marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, color: '#6B6B70' }}>내 초대 코드</Text>
                  <Text style={{ marginLeft: 8, fontSize: 14.5, fontWeight: '700', color: '#000000', letterSpacing: 0.3 }}>SEYEONG-1208</Text>
                </View>
                <Btn label="커플 연결하기" onPress={() => { if (code.trim().length < 4) { toast('초대 코드를 확인해 주세요'); return; } finish(demo); }} style={{ marginTop: 14 }} />
                <Btn label="건너뛰고 미리보기 들어가기 →" kind="glass" onPress={() => finish(demo)} style={{ marginTop: 8 }} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#000000' }}>데모 데이터로 미리보기</Text>
                    <Text style={{ fontSize: 12, color: '#6B6B70', marginTop: 1 }}>예시 데이터 채우기</Text>
                  </View>
                  <Toggle value={demo} onValueChange={setDemo} />
                </View>
                <Btn label="뒤로" kind="glass" onPress={() => go('welcome')} style={{ marginTop: 10 }} />
              </Glass>
            </View>
          ) : null}

          <View style={{ marginTop: 'auto', paddingTop: 24, alignItems: 'center' }}>
            <Text style={{ fontSize: 11.5, color: '#8E8E93', textAlign: 'center', lineHeight: 17 }}>
              화면에 나오는 이름 · 날짜 · 사진 · 대화는 전부 가상의 데모 데이터예요.{'\n'}실제 개인정보·계정·서버는 포함되어 있지 않아요.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  tinyAv: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#EAEAEA' },
  lbl: { fontSize: 12.5, fontWeight: '700', color: '#6B6B70', marginTop: 12, marginBottom: 6 },
});
