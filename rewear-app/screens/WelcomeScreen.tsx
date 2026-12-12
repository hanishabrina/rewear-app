import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import GlassView from '../components/GlassView';
import SmoothView from '../components/SmoothView';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

export default function WelcomeScreen({ navigation }: { navigation: any }) {
  const { currentUser, authReady, loginUser, registerUser, flash, setFlash } = useStore();
  const { isWide } = useResponsive();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [city, setCity] = useState('Banda Aceh');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Jika sesi masih aktif, langsung masuk ke aplikasi utama
  useEffect(() => {
    if (authReady && currentUser) {
      navigation.replace('MainTabs');
    }
  }, [authReady, currentUser]);

  const switchMode = (target: 'login' | 'register') => {
    setMode(target);
    setFormError(null);
  };

  const fillDemoAccount = () => {
    setLoginEmail('ihsan@rewear.id');
    setLoginPassword('password123');
    setFormError(null);
  };

  const handleLogin = async () => {
    setFormError(null);
    if (!loginEmail.trim() || !loginPassword) {
      setFormError('Silakan isi email dan kata sandi terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    const res = await loginUser(loginEmail, loginPassword);
    setSubmitting(false);

    if (res.ok) {
      navigation.replace('MainTabs');
    } else {
      setFormError(res.message);
    }
  };

  const handleRegister = async () => {
    setFormError(null);
    if (!fullName.trim() || !username.trim() || !regEmail.trim() || !regPassword) {
      setFormError('Semua kolom wajib diisi untuk membuat akun.');
      return;
    }
    if (!regEmail.includes('@')) {
      setFormError('Format email tidak valid.');
      return;
    }
    if (regPassword.length < 6) {
      setFormError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setFormError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    const res = await registerUser({
      fullName,
      username,
      email: regEmail,
      password: regPassword,
      city,
    });
    setSubmitting(false);

    if (res.ok) {
      navigation.replace('MainTabs');
    } else {
      setFormError(res.message);
    }
  };

  return (
    <SmoothView style={styles.container}>
      <View style={styles.ambientOrbOne} pointerEvents="none" />
      <View style={styles.ambientOrbTwo} pointerEvents="none" />

      <Container style={{ flex: 1, paddingTop: Platform.OS === 'web' ? 0 : StatusBarInset }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={Platform.OS === 'web' ? ({ flex: 1, overflowY: 'auto' } as any) : { flex: 1 }}
            contentContainerStyle={[styles.scrollContent, isWide && styles.webCenterLayout]}
            showsVerticalScrollIndicator={false}
          >
            {flash && (
              <View
                style={[
                  styles.flashBanner,
                  flash.type === 'error' ? styles.flashError : styles.flashSuccess,
                ]}
              >
                <Ionicons
                  name={
                    flash.type === 'error'
                      ? 'alert-circle-outline'
                      : 'checkmark-circle-outline'
                  }
                  size={18}
                  color={flash.type === 'error' ? Colors.errorText : Colors.successText}
                />
                <Text
                  style={[
                    styles.flashText,
                    {
                      color:
                        flash.type === 'error' ? Colors.errorText : Colors.successText,
                    },
                  ]}
                >
                  {flash.text}
                </Text>
                <TouchableOpacity onPress={() => setFlash(null)}>
                  <Ionicons name="close" size={16} color={Colors.ink} />
                </TouchableOpacity>
              </View>
            )}

            <View style={[styles.mainWrap, isWide && styles.webSplitRow]}>
              {/* Editorial Brand Showcase */}
              <View style={[styles.heroCol, isWide && { flex: 1.05 }]}>
                <View style={styles.eyebrowPill}>
                  <Text style={styles.eyebrowText}>CIRCULAR FASHION PLATFORM</Text>
                </View>
                <Text style={[styles.brandHeadline, isWide && { fontSize: 44, lineHeight: 52 }]}>
                  ReWear
                </Text>
                <Text style={styles.tagline}>
                  Perpanjang usia pakaian berkualitas melalui ekosistem jual beli, tukar gaya, dan donasi fashion terkurasi.
                </Text>

                <View style={styles.featureList}>
                  <View style={styles.featureRow}>
                    <View style={styles.featureIcon}>
                      <Ionicons name="pricetag-outline" size={16} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>Jual Pakaian Preloved</Text>
                      <Text style={styles.featureDesc}>Kelola etalase pribadi dan tawarkan koleksi terbaikmu.</Text>
                    </View>
                  </View>

                  <View style={styles.featureRow}>
                    <View style={styles.featureIcon}>
                      <Ionicons name="repeat-outline" size={16} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>Barter & Tukar Gaya</Text>
                      <Text style={styles.featureDesc}>Segarkan isi lemari dengan sistem tukar sesama anggota.</Text>
                    </View>
                  </View>

                  <View style={styles.featureRow}>
                    <View style={styles.featureIcon}>
                      <Ionicons name="heart-outline" size={16} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>Donasi Berkelanjutan</Text>
                      <Text style={styles.featureDesc}>Salurkan pakaian layak pakai secara gratis kepada yang membutuhkan.</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Frosted Glass Login / Register Card */}
              <GlassView variant="white" intensity={85} style={[styles.authCard, isWide && { flex: 0.95 }]}>
                {/* Mode Switcher */}
                <View style={styles.tabSwitch}>
                  <TouchableOpacity
                    style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
                    onPress={() => switchMode('login')}
                  >
                    <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Masuk</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.tabBtn, mode === 'register' && styles.tabBtnActive]}
                    onPress={() => switchMode('register')}
                  >
                    <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Daftar Akun</Text>
                  </TouchableOpacity>
                </View>

                {formError && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle-outline" size={16} color={Colors.errorText} />
                    <Text style={styles.errorText}>{formError}</Text>
                  </View>
                )}

                {mode === 'login' ? (
                  <View>
                    <Text style={styles.cardHeading}>Masuk ke Etalase</Text>
                    <Text style={styles.cardSub}>Gunakan akun terdaftar untuk mengelola pakaian dan pesanan.</Text>

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="contoh: ihsan@rewear.id"
                      placeholderTextColor={Colors.inkMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={loginEmail}
                      onChangeText={setLoginEmail}
                    />

                    <Text style={styles.label}>Kata Sandi</Text>
                    <View style={styles.passwordWrap}>
                      <TextInput
                        style={styles.passwordInput}
                        placeholder="Masukkan kata sandi"
                        placeholderTextColor={Colors.inkMuted}
                        secureTextEntry={!showPass}
                        value={loginPassword}
                        onChangeText={setLoginPassword}
                      />
                      <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                        <Ionicons
                          name={showPass ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color={Colors.inkMuted}
                        />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[styles.primaryBtn, submitting && { opacity: 0.65 }]}
                      onPress={handleLogin}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator color={Colors.surface} />
                      ) : (
                        <Text style={styles.primaryBtnText}>Masuk Sekarang</Text>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.demoHelperBtn} onPress={fillDemoAccount}>
                      <Ionicons name="sparkles-outline" size={14} color={Colors.primary} />
                      <Text style={styles.demoHelperText}>Isi Otomatis Akun Demo (ihsan@rewear.id)</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View>
                    <Text style={styles.cardHeading}>Buat Akun Baru</Text>
                    <Text style={styles.cardSub}>Daftar untuk mulai mengunggah dan menjual pakaian preloved.</Text>

                    <Text style={styles.label}>Nama Lengkap</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Contoh: M. Ihsan"
                      placeholderTextColor={Colors.inkMuted}
                      value={fullName}
                      onChangeText={setFullName}
                    />

                    <View style={styles.twoColRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Username Etalase</Text>
                        <TextInput
                          style={styles.input}
                          placeholder="ihsan.archive"
                          placeholderTextColor={Colors.inkMuted}
                          autoCapitalize="none"
                          value={username}
                          onChangeText={setUsername}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Kota Domisili</Text>
                        <TextInput
                          style={styles.input}
                          placeholder="Banda Aceh"
                          placeholderTextColor={Colors.inkMuted}
                          value={city}
                          onChangeText={setCity}
                        />
                      </View>
                    </View>

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="nama@email.com"
                      placeholderTextColor={Colors.inkMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={regEmail}
                      onChangeText={setRegEmail}
                    />

                    <Text style={styles.label}>Kata Sandi (Min. 6 Karakter)</Text>
                    <View style={styles.passwordWrap}>
                      <TextInput
                        style={styles.passwordInput}
                        placeholder="Buat kata sandi"
                        placeholderTextColor={Colors.inkMuted}
                        secureTextEntry={!showPass}
                        value={regPassword}
                        onChangeText={setRegPassword}
                      />
                      <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                        <Ionicons
                          name={showPass ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color={Colors.inkMuted}
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ulangi kata sandi"
                      placeholderTextColor={Colors.inkMuted}
                      secureTextEntry={!showPass}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />

                    <TouchableOpacity
                      style={[styles.primaryBtn, submitting && { opacity: 0.65 }]}
                      onPress={handleRegister}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator color={Colors.surface} />
                      ) : (
                        <Text style={styles.primaryBtnText}>Daftar & Masuk</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </GlassView>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  ambientOrbOne: {
    position: 'absolute',
    top: -100,
    left: -70,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(89, 22, 34, 0.11)',
  },
  ambientOrbTwo: {
    position: 'absolute',
    bottom: -90,
    right: -60,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(166, 75, 42, 0.11)',
  },
  scrollContent: { padding: 20, paddingBottom: 40 },
  webCenterLayout: { flexGrow: 1, justifyContent: 'center', paddingVertical: 40 },
  flashBanner: {
    width: '100%',
    maxWidth: 1060,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 18,
  },
  flashSuccess: {
    backgroundColor: Colors.successBg,
    borderColor: Colors.successBorder,
  },
  flashError: {
    backgroundColor: Colors.errorBg,
    borderColor: Colors.errorBorder,
  },
  flashText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  mainWrap: { width: '100%', maxWidth: 1060, alignSelf: 'center', gap: 28 },
  webSplitRow: { flexDirection: 'row', alignItems: 'center', gap: 48 },
  heroCol: { paddingVertical: 8 },
  eyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 12,
  },
  eyebrowText: { fontSize: 10.5, letterSpacing: 1.4, fontWeight: '700', color: Colors.primary },
  brandHeadline: { fontFamily: Fonts.serif, fontSize: 36, fontWeight: '700', color: Colors.primary },
  tagline: { fontSize: 14.5, color: Colors.inkMuted, lineHeight: 22, marginTop: 10, marginBottom: 22 },
  featureList: { gap: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { fontSize: 13.5, fontWeight: '700', color: Colors.ink },
  featureDesc: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 2, lineHeight: 18 },
  authCard: { borderRadius: 18, padding: 22 },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: 'rgba(89, 22, 34, 0.08)',
    borderRadius: 11,
    padding: 4,
    marginBottom: 18,
  },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  tabBtnActive: { backgroundColor: Colors.surface },
  tabText: { fontSize: 13, fontWeight: '600', color: Colors.inkMuted },
  tabTextActive: { color: Colors.primary, fontWeight: '700' },
  cardHeading: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: Colors.ink },
  cardSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 3, marginBottom: 6 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    padding: 10,
    borderRadius: 9,
    marginBottom: 10,
  },
  errorText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: Colors.errorText },
  label: { fontSize: 12, fontWeight: '700', color: Colors.ink, marginTop: 11, marginBottom: 5 },
  twoColRow: { flexDirection: 'row', gap: 10 },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13.5,
    color: Colors.ink,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 9,
  },
  passwordInput: { flex: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 13.5, color: Colors.ink },
  eyeBtn: { paddingHorizontal: 12 },
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: { color: Colors.surface, fontSize: 14, fontWeight: '700' },
  demoHelperBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: Colors.primarySoft,
  },
  demoHelperText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
});