import { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import SmoothView from '../components/SmoothView';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';

export default function LoginScreen({ navigation }: { navigation: any }) {
  const { loginUser, showFlash } = useStore();
  const { isWide } = useResponsive();
  const [email, setEmail] = useState('ihsan@rewear.id');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }
    const res = await loginUser(email, password);
    if (!res.ok) {
      setErrorMsg(res.message);
      showFlash(res.message, 'error');
      return;
    }
    navigation.replace('MainTabs');
  };

  return (
    <SmoothView style={styles.container}>
      <SafeAreaView style={{ flex: 1, paddingTop: isWide ? 0 : StatusBarInset }}>
        <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={[styles.scrollWrap, isWide && styles.webCenter]}>
          <View style={[styles.cardWrap, isWide && styles.webCard]}>
            <Text style={styles.brand}>ReWear</Text>
            <Text style={styles.subtitle}>Masuk ke lemari personal untuk mengelola koleksi dan transaksi.</Text>

            <Text style={styles.label}>Alamat Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (errorMsg) setErrorMsg(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Kata Sandi</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (errorMsg) setErrorMsg(null);
              }}
              secureTextEntry
            />

            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
              <Text style={styles.btnPrimaryText}>Masuk ke Akun</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.guestBtn} onPress={() => navigation.replace('MainTabs')}>
              <Text style={styles.guestText}>Lanjut Tanpa Masuk</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ marginTop: 20 }}
              onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.replace('MainTabs'))}
            >
              <Text style={styles.backText}>← Kembali ke Katalog</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollWrap: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  webCenter: { alignItems: 'center' },
  cardWrap: { width: '100%' },
  webCard: { maxWidth: 420, backgroundColor: Colors.surface, padding: 36, borderRadius: 14, borderWidth: 1, borderColor: Colors.hairline },
  brand: { fontFamily: Fonts.serif, fontSize: 32, fontWeight: '700', color: Colors.primary, marginBottom: 6 },
  subtitle: { color: Colors.inkMuted, fontSize: 13.5, lineHeight: 20, marginBottom: 18 },
  label: { fontSize: 12, fontWeight: '700', color: Colors.ink, marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.hairline, borderRadius: 10, padding: 13, fontSize: 14, color: Colors.ink },
  errorText: { color: Colors.errorText, fontSize: 12.5, fontWeight: '600', marginTop: 10 },
  btnPrimary: { backgroundColor: Colors.primary, paddingVertical: 15, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  btnPrimaryText: { color: Colors.surface, fontWeight: '700', fontSize: 14.5 },
  guestBtn: { borderWidth: 1, borderColor: Colors.hairline, backgroundColor: Colors.surface, paddingVertical: 13, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  guestText: { color: Colors.ink, fontWeight: '600', fontSize: 13.5 },
  backText: { textAlign: 'center', color: Colors.inkMuted, fontWeight: '600', fontSize: 13 },
});