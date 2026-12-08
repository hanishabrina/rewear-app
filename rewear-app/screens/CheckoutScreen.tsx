import React, { useState } from 'react';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { Product } from '../types/rewear';

export default function CheckoutScreen({ route, navigation }: { route: any; navigation: any }) {
  const { addOrder, showFlash } = useStore();
  const { isWide } = useResponsive();
  const product: Product = route.params?.product;
  const [payment, setPayment] = useState('QRIS Instan');
  const [shipping, setShipping] = useState<{ label: string; cost: number }>({
    label: 'Kurir Reguler (2-3 Hari)',
    cost: 15000,
  });

  if (!product) return null;

  const shippingOptions = [
    { label: 'Kurir Reguler (2-3 Hari)', cost: 15000 },
    { label: 'Ekspres Besok Sampai', cost: 28000 },
    { label: 'Ambil Langsung / COD Lokal', cost: 0 },
  ];

  const handleConfirm = () => {
    addOrder(product, payment, shipping.cost);
    showFlash('Pesanan berhasil dikonfirmasi!');
    navigation.replace('Orders');
  };

  return (
    <SmoothView style={styles.container}>
      <SafeAreaView style={{ flex: 1, minHeight: 0, paddingTop: isWide ? 0 : StatusBarInset }}>
        {isWide && <WebNavbar navigation={navigation} />}

        <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ padding: isWide ? 28 : 18, paddingTop: isWide ? 90 : 18 }}>
          <View style={[styles.wrap, isWide && styles.webRow]}>
            <View style={isWide ? { flex: 1.3 } : undefined}>
              <View style={styles.cardRow}>
                <View style={styles.thumbBox}>
                  <Image source={{ uri: product.image }} style={styles.thumb} resizeMode="contain" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{product.title}</Text>
                  <Text style={styles.price}>Rp{product.price.toLocaleString('id-ID')}</Text>
                  <Text style={styles.muted}>{product.seller} · Size {product.size}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Opsi Pengiriman</Text>
              {shippingOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.label}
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
                  style={[styles.payOption, payment === m && styles.payOptionActive]}
                  onPress={() => setPayment(m)}
                >
                  <Text style={styles.bold}>{m}</Text>
                  <Ionicons name={payment === m ? 'radio-button-on' : 'radio-button-off'} size={20} color={Colors.primary} />
                </TouchableOpacity>
              ))}
            </View>

            <View style={isWide ? { flex: 0.9 } : undefined}>
              <Text style={[styles.sectionTitle, isWide && { marginTop: 0 }]}>Ringkasan Pembayaran</Text>
              <View style={styles.box}>
                <View style={styles.row}><Text style={styles.muted}>Harga Item</Text><Text>Rp{product.price.toLocaleString('id-ID')}</Text></View>
                <View style={styles.row}><Text style={styles.muted}>Ongkos Kirim</Text><Text>Rp{shipping.cost.toLocaleString('id-ID')}</Text></View>
                <View style={[styles.row, { borderTopWidth: 1, borderTopColor: Colors.hairline, paddingTop: 10, marginTop: 6 }]}>
                  <Text style={styles.bold}>Total Pembayaran</Text>
                  <Text style={[styles.bold, { color: Colors.primary, fontSize: 16 }]}>
                    Rp{(product.price + shipping.cost).toLocaleString('id-ID')}
                  </Text>
                </View>

                {isWide && (
                  <TouchableOpacity style={[styles.btnPrimary, { marginTop: 16 }]} onPress={handleConfirm}>
                    <Text style={styles.btnText}>Konfirmasi Pesanan</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </ScrollView>

        {!isWide && (
          <View style={styles.footer}>
            <TouchableOpacity style={styles.btnPrimary} onPress={handleConfirm}>
              <Text style={styles.btnText}>Konfirmasi Pesanan</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  wrap: { width: '100%' },
  webRow: { flexDirection: 'row', maxWidth: 1060, alignSelf: 'center', gap: 28, alignItems: 'flex-start' },
  cardRow: { flexDirection: 'row', backgroundColor: Colors.surface, padding: 14, borderRadius: 12, gap: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.hairline },
  thumbBox: { width: 64, height: 68, borderRadius: 8, backgroundColor: Colors.studioBg, padding: 6 },
  thumb: { width: '100%', height: '100%' },
  title: { fontFamily: Fonts.serif, fontSize: 16, fontWeight: '700', color: Colors.ink },
  price: { fontSize: 15, fontWeight: '800', color: Colors.primary, marginVertical: 2 },
  priceSmall: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  muted: { fontSize: 12, color: Colors.inkMuted },
  bold: { fontSize: 13.5, fontWeight: '700', color: Colors.ink },
  sectionTitle: { fontSize: 13.5, fontWeight: '700', marginTop: 18, marginBottom: 8, color: Colors.ink },
  payOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: Colors.hairline, marginBottom: 8 },
  payOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  box: { backgroundColor: Colors.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: Colors.hairline, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  footer: { padding: 16, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.hairline },
  btnPrimary: { backgroundColor: Colors.primary, paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: Colors.surface, fontWeight: '700', fontSize: 14.5 },
});

