import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import GlassView from '../components/GlassView';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { Product } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

export default function ProfileScreen({ navigation }: { navigation: any }) {
  const {
    currentUser,
    logoutUser,
    products,
    savedIds,
    orders,
    startEditing,
    deleteProduct,
    showFlash,
  } = useStore();
  const { isWide } = useResponsive();
  const [activeTab, setActiveTab] = useState<'mine' | 'all' | 'saved'>('mine');

  const activeUsername = currentUser?.username || '';
  const myProducts = activeUsername ? products.filter((p) => p.seller === activeUsername) : [];
  const savedProducts = products.filter((p) => savedIds.includes(p.id));

  const displayedList =
    activeTab === 'mine' ? myProducts : activeTab === 'saved' ? savedProducts : products;

  const handleEdit = (item: Product) => {
    startEditing(item);
    navigation.navigate('Sell');
  };

  const handleDelete = (item: Product) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Hapus "${item.title}" dari katalog?`)) {
        deleteProduct(item.id);
      }
      return;
    }

    Alert.alert('Hapus Pakaian', `Yakin ingin menghapus "${item.title}"?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => deleteProduct(item.id) },
    ]);
  };

  const handleLogout = async () => {
    const executeLogout = async () => {
      showFlash('Anda telah keluar dari akun.');
      await logoutUser();

      let rootNav = navigation;
      while (rootNav?.getParent?.()) {
        rootNav = rootNav.getParent();
      }

      if (rootNav?.reset) {
        rootNav.reset({
          index: 0,
          routes: [{ name: 'Welcome' }],
        });
      } else {
        rootNav?.navigate?.('Welcome');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Yakin ingin keluar dari akun?')) {
        await executeLogout();
      }
      return;
    }

    Alert.alert('Konfirmasi Keluar', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: executeLogout },
    ]);
  };

  const handleOpenLogin = () => {
    let rootNav = navigation;
    while (rootNav?.getParent?.()) {
      rootNav = rootNav.getParent();
    }
    rootNav?.navigate?.('Login');
  };

  return (
    <SmoothView style={styles.container}>
      <View style={styles.ambientOrb} pointerEvents="none" />
      <Container style={{ flex: 1, minHeight: 0, paddingTop: Platform.OS === 'web' ? 0 : StatusBarInset }}>
        <WebNavbar navigation={navigation} activeRoute="Profile" />

        <ScrollView
          style={Platform.OS === 'web' ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any) : { flex: 1 }}
          contentContainerStyle={{
            padding: isWide ? 28 : 16,
            paddingTop: isWide ? 90 : 16,
            paddingBottom: isWide ? 48 : 110,
          }}
          showsVerticalScrollIndicator={true}
        >
          <View style={[styles.wrap, isWide && { maxWidth: 1080, alignSelf: 'center' }]}>
            {/* Profile Header Card */}
            <GlassView variant="white" intensity={75} style={styles.profileCard}>
              <View style={styles.profileTopRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {currentUser ? currentUser.fullName[0].toUpperCase() : 'T'}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.fullName}>
                    {currentUser ? currentUser.fullName : 'Mode Tamu'}
                  </Text>
                  <Text style={styles.username}>
                    {currentUser ? currentUser.username : 'Belum masuk akun'}
                  </Text>
                  <Text style={styles.metaText}>
                    {currentUser
                      ? `${currentUser.email} · ${currentUser.city}`
                      : 'Masuk untuk mengelola etalase dan transaksi Anda'}
                  </Text>
                </View>

                {currentUser ? (
                  <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={16} color={Colors.errorText} />
                    <Text style={styles.logoutText}>Keluar</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={styles.loginBtn} onPress={handleOpenLogin}>
                    <Ionicons name="log-in-outline" size={16} color={Colors.surface} />
                    <Text style={styles.loginBtnText}>Masuk</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>{myProducts.length}</Text>
                  <Text style={styles.statLabel}>Unggahan Saya</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>{savedProducts.length}</Text>
                  <Text style={styles.statLabel}>Tersimpan</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>{orders.length}</Text>
                  <Text style={styles.statLabel}>Pesanan</Text>
                </View>
              </View>
            </GlassView>

            {/* Action & Tab Bar */}
            <View style={styles.sectionHeader}>
              <View style={styles.tabGroup}>
                <TouchableOpacity
                  style={[styles.tabPill, activeTab === 'mine' && styles.tabPillActive]}
                  onPress={() => setActiveTab('mine')}
                >
                  <Text style={[styles.tabPillText, activeTab === 'mine' && styles.tabPillTextActive]}>
                    Unggahan Saya ({myProducts.length})
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tabPill, activeTab === 'all' && styles.tabPillActive]}
                  onPress={() => setActiveTab('all')}
                >
                  <Text style={[styles.tabPillText, activeTab === 'all' && styles.tabPillTextActive]}>
                    Kelola Semua ({products.length})
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tabPill, activeTab === 'saved' && styles.tabPillActive]}
                  onPress={() => setActiveTab('saved')}
                >
                  <Text style={[styles.tabPillText, activeTab === 'saved' && styles.tabPillTextActive]}>
                    Disimpan ({savedProducts.length})
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  startEditing(null);
                  navigation.navigate('Sell');
                }}
              >
                <Ionicons name="add" size={16} color={Colors.surface} />
                <Text style={styles.addBtnText}>Unggah Baru</Text>
              </TouchableOpacity>
            </View>

            {/* Item List with CRUD Controls */}
            {displayedList.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Belum ada pakaian di daftar ini</Text>
                <Text style={styles.emptySub}>
                  Unggah pakaian pertama Anda atau buka tab "Kelola Semua" untuk mengedit item katalog.
                </Text>
              </View>
            ) : (
              <View style={styles.listCol}>
                {displayedList.map((item) => (
                  <View key={item.id} style={styles.itemRow}>
                    <Image source={{ uri: item.image }} style={styles.itemImg} resizeMode="contain" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemMeta}>
                        {item.txType} · {item.category} · Size {item.size} · Penjual: {item.seller}
                      </Text>
                      <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                      <Text style={styles.itemPrice}>
                        {item.txType === 'Jual'
                          ? `Rp${item.price.toLocaleString('id-ID')}`
                          : item.txType === 'Donasi'
                          ? 'Gratis (Donasi)'
                          : 'Barter (Tukar)'}
                      </Text>
                    </View>

                    <View style={styles.crudActions}>
                      <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                        <Ionicons name="create-outline" size={15} color={Colors.primary} />
                        <Text style={styles.editBtnText}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item)}>
                        <Ionicons name="trash-outline" size={15} color={Colors.errorText} />
                        <Text style={styles.delBtnText}>Hapus</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  ambientOrb: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(89, 22, 34, 0.08)',
  },
  wrap: { width: '100%', gap: 18 },
  profileCard: { borderRadius: 16, padding: 20 },
  profileTopRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Fonts.serif, fontSize: 24, fontWeight: '700', color: Colors.surface },
  fullName: { fontFamily: Fonts.serif, fontSize: 20, fontWeight: '700', color: Colors.ink },
  username: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 1 },
  metaText: { fontSize: 12, color: Colors.inkMuted, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  logoutText: { fontSize: 12.5, fontWeight: '700', color: Colors.errorText },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: Colors.primary,
  },
  loginBtnText: { fontSize: 12.5, fontWeight: '700', color: Colors.surface },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.65)',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  statNum: { fontFamily: Fonts.serif, fontSize: 19, fontWeight: '700', color: Colors.primary },
  statLabel: { fontSize: 11.5, color: Colors.inkMuted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  tabGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tabPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  tabPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabPillText: { fontSize: 12.5, fontWeight: '600', color: Colors.ink },
  tabPillTextActive: { color: Colors.surface, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
  },
  addBtnText: { color: Colors.surface, fontSize: 12.5, fontWeight: '700' },
  listCol: { gap: 10 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    gap: 12,
  },
  itemImg: { width: 58, height: 64, backgroundColor: Colors.surface, borderRadius: 6 },
  itemMeta: { fontSize: 11, color: Colors.inkMuted },
  itemTitle: { fontSize: 14, fontWeight: '700', color: Colors.ink, marginTop: 2 },
  itemPrice: { fontSize: 13.5, fontWeight: '800', color: Colors.primary, marginTop: 3 },
  crudActions: { flexDirection: 'row', gap: 8 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.primarySoft,
  },
  editBtnText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.errorBg,
  },
  delBtnText: { fontSize: 12, fontWeight: '700', color: Colors.errorText },
  emptyBox: {
    backgroundColor: Colors.surface,
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 14.5, fontWeight: '700', color: Colors.ink },
  emptySub: { fontSize: 12.5, color: Colors.inkMuted, textAlign: 'center', marginTop: 4 },
});