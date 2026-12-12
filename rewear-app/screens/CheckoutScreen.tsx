import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { Product } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

export default function CheckoutScreen({ route, navigation }: { route: any; navigation: any }) {
  const { currentUser, addOrder, flash, setFlash, showFlash } = useStore();
  const { isWide } = useResponsive();
  const product: Product = route.params?.product;
  const [payment, setPayment] = useState('QRIS Instan');
  const [shipping, setShipping] = useState<{ label: string; cost: number }>({
    label: 'Kurir Reguler (2-3 Hari)',
    cost: 15000,
  });
  const [submitting, setSubmitting] = useState(false);

  if (!product) return null;

  const shippingOptions = [
    { label: 'Kurir Reguler (2-3 Hari)', cost: 15000 },
    { label: 'Ekspres Besok Sampai', cost: 28000 },
    { label: 'Ambil Langsung / COD Lokal', cost: 0 },
  ];

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'Home' });
    }
  };

  const goToOrdersScreen = () => {
    const rootRoutes: string[] = navigation?.getState?.()?.routeNames || [];
    if (rootRoutes.includes('MainTabs')) {
      navigation.navigate('MainTabs', { screen: 'Orders' });
      return;
    }

    const parentNav = navigation?.getParent?.();
    const parentRoutes: string[] = parentNav?.getState?.()?.routeNames || [];
    if (parentRoutes.includes('MainTabs')) {
      parentNav.navigate('MainTabs', { screen: 'Orders' });
      return;
    }

    navigation.navigate('Orders');
  };

  const goToLoginScreen = () => {
    const rootRoutes: string[] = navigation?.getState?.()?.routeNames || [];
    if (rootRoutes.includes('Login')) {
      navigation.navigate('Login');
      return;
    }

    const parentNav = navigation?.getParent?.();
    if (parentNav?.getState?.()?.routeNames?.includes('Login')) {
      parentNav.navigate('Login');
      return;
    }

    navigation.navigate('Login');
  };

  const handleConfirm = async () => {
    if (submitting) return;

    if (!currentUser) {
      showFlash('Silakan masuk akun terlebih dahulu untuk konfirmasi pesanan.', 'error');
      goToLoginScreen();
      return;
    }

    try {
      setSubmitting(true);
      await Promise.resolve(addOrder(product, payment, shipping.cost));
      showFlash('Pesanan berhasil dikonfirmasi!');
      goToOrdersScreen();
    } catch {
      showFlash('Gagal memproses pesanan, silakan coba lagi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalAmount = product.price + shipping.cost;

  return (
    <SmoothView style={styles.container}>
      <Container style={{ flex: 1, minHeight: 0 }}>
        {isWide ? (
          <WebNavbar navigation={navigation} />
        ) : (
          <View
            style={[
              styles.mobileHeader,
              { paddingTop: Platform.OS === 'web' ? 12 : StatusBarInset + 8 },
            ]}
          >
            <TouchableOpacity style={styles.backBtn} activeOpacity={0.8} onPress={handleBack}>
              <Ionicons name="arrow-back" size={17} color={Colors.primary} />
              <Text style={styles.backBtnText}>Kembali</Text>
            </TouchableOpacity>
            <Text style={styles.mobileHeaderTitle}>Checkout</Text>
            <View style={{ width: 74 }} />
          </View>
        )}

        {flash && (
          <View
            style={[
              styles.floatingFlash,
              { top: isWide ? 82 : (Platform.OS === 'web' ? 0 : StatusBarInset) + 56 },
              flash.type === 'error' ? styles.flashError : styles.flashSuccess,
            ]}
          >
            <Text
              style={[
                styles.flashText,
                { color: flash.type === 'error' ? Colors.errorText : Colors.successText },
              ]}
            >
              {flash.text}
            </Text>
            <TouchableOpacity onPress={() => setFlash(null)}>
              <Ionicons name="close" size={16} color={Colors.ink} />
            </TouchableOpacity>
          </View>
        )}

        <ScrollView
          style={
            Platform.OS === 'web'
              ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any)
              : { flex: 1 }
          }
          contentContainerStyle={{
            padding: isWide ? 28 : 16,
            paddingTop: isWide ? 90 : 16,
            paddingBottom: isWide ? 48 : 110,
          }}
          showsVerticalScrollIndicator={true}
        >
          <View style={[styles.wrap, isWide && styles.webRow]}>
            <View style={isWide ? { flex: 1.3 } : undefined}>
              <View style={styles.cardRow}>
                <View style={styles.thumbBox}>
                  <Image source={{ uri: product.image }} style={styles.thumb} resizeMode="contain" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{product.title}</Text>
                  <Text style={styles.price}>Rp{product.price.toLocaleString('id-ID')}</Text>
                  <Text style={styles.muted}>
                    {product.seller} · Size {product.size}
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Opsi Pengiriman</Text>
              {shippingOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.label}
                  activeOpacity={0.85}
                  style={[styles.payOption, shipping.label === opt.label && styles.payOptionActive]}
                  onPress={() => setShipping(opt)}
                >
                  <Text style={styles.bold}>{opt.label}</Text>
                  <Text style={styles.priceSmall}>
                    {opt.cost === 0 ? 'Gratis' : `Rp${opt.cost.toLocaleString('id-ID')}`}
                  </Text>
                </TouchableOpacity>
              ))}

              <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
              {['QRIS Instan', 'Transfer Virtual Account', 'COD (Bayar di Tempat)'].map((m) => (
                <TouchableOpacity
                  key={m}
                  activeOpacity={0.85}
                  style={[styles.payOption, payment === m && styles.payOptionActive]}
                  onPress={() => setPayment(m)}
                >
                  <Text style={styles.bold}>{m}</Text>
                  <Ionicons
                    name={payment === m ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={Colors.primary}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <View style={isWide ? { flex: 0.9 } : undefined}>
              <Text style={[styles.sectionTitle, isWide && { marginTop: 0 }]}>
                Ringkasan Pembayaran
              </Text>
              <View style={styles.box}>
                <View style={styles.row}>
                  <Text style={styles.muted}>Harga Item</Text>
                  <Text style={styles.valText}>Rp{product.price.toLocaleString('id-ID')}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.muted}>Ongkos Kirim</Text>
                  <Text style={styles.valText}>Rp{shipping.cost.toLocaleString('id-ID')}</Text>
                </View>
                <View
                  style={[
                    styles.row,
                    {
                      borderTopWidth: 1,
                      borderTopColor: Colors.hairline,
                      paddingTop: 10,
                      marginTop: 6,
                    },
                  ]}
                >
                  <Text style={styles.bold}>Total Pembayaran</Text>
                  <Text style={[styles.bold, { color: Colors.primary, fontSize: 16 }]}>
                    Rp{totalAmount.toLocaleString('id-ID')}
                  </Text>
                </View>

                {isWide && (
                  <TouchableOpacity
                    style={[styles.btnPrimary, { marginTop: 16 }, submitting && { opacity: 0.65 }]}
                    activeOpacity={0.85}
                    disabled={submitting}
                    onPress={handleConfirm}
                  >
                    <Text style={styles.btnText}>
                      {submitting ? 'Memproses...' : 'Konfirmasi Pesanan'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </ScrollView>

        {!isWide && (
          <View style={styles.footer}>
            <View style={styles.footerTotalRow}>
              <Text style={styles.muted}>Total Bayar</Text>
              <Text style={styles.footerTotalAmount}>
                Rp{totalAmount.toLocaleString('id-ID')}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.btnPrimary, submitting && { opacity: 0.65 }]}
              activeOpacity={0.85}
              disabled={submitting}
              onPress={handleConfirm}
            >
              <Text style={styles.btnText}>
                {submitting ? 'Memproses...' : 'Konfirmasi Pesanan'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  floatingFlash: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
    maxWidth: 1060,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  flashSuccess: { backgroundColor: Colors.successBg, borderColor: Colors.successBorder },
  flashError: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  flashText: { fontSize: 13, fontWeight: '600', flex: 1, marginRight: 8 },
  mobileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    zIndex: 20,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  backBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileHeaderTitle: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.ink,
  },
  wrap: { width: '100%' },
  webRow: {
    flexDirection: 'row',
    maxWidth: 1060,
    alignSelf: 'center',
    gap: 28,
    alignItems: 'flex-start',
  },
  cardRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 12,
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  thumbBox: {
    width: 64,
    height: 68,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
    padding: 6,
  },
  thumb: { width: '100%', height: '100%' },
  title: { fontFamily: Fonts.serif, fontSize: 16, fontWeight: '700', color: Colors.ink },
  price: { fontSize: 15, fontWeight: '800', color: Colors.primary, marginVertical: 2 },
  priceSmall: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  muted: { fontSize: 12, color: Colors.inkMuted },
  valText: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  bold: { fontSize: 13.5, fontWeight: '700', color: Colors.ink },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 8,
    color: Colors.ink,
  },
  payOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 8,
  },
  payOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  box: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    gap: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 26 : 18,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    zIndex: 30,
  },
  footerTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  footerTotalAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: Colors.surface, fontWeight: '700', fontSize: 14.5 },
});