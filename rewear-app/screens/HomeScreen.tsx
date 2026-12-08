import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassView from '../components/GlassView';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { Product } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { products, categories, orders, savedIds, toggleSaved, startEditing, loading, error, flash, setFlash, fetchProducts, unreadChatCount, openChatInbox } = useStore();
  const { isWide, numColumns } = useResponsive();
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [modeFilter, setModeFilter] = useState<'Semua' | 'Jual' | 'Tukar' | 'Donasi'>('Semua');
  const [refreshing, setRefreshing] = useState(false);

  const handleSelectCategory = async (cat: string) => {
    setSelectedCat(cat);
    await fetchProducts(cat);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts(selectedCat);
    setRefreshing(false);
  };

  const visibleProducts = products.filter((p) => modeFilter === 'Semua' || p.txType === modeFilter);

  const getBadgeColor = (type: Product['txType']) => {
    if (type === 'Tukar') return Colors.badgeTukar;
    if (type === 'Donasi') return Colors.badgeDonasi;
    return Colors.badgeJual;
  };

  const cardWidthPercent = numColumns === 3 ? '31.8%' : '48.2%';

  const renderCard = ({ item }: { item: Product }) => {
    const isSaved = savedIds.includes(item.id);
    return (
      <View style={[styles.card, { width: cardWidthPercent }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Detail', { product: item })}
        >
          <View style={[styles.imgBox, isWide && { height: 210 }]}>
            <Image source={{ uri: item.image }} style={styles.cardImg} resizeMode="contain" />

            {/* Translucent Glass Mode Pill */}
            <View style={[styles.badge, { backgroundColor: getBadgeColor(item.txType) }]}>
              <Text style={styles.badgeText}>{item.txType}</Text>
            </View>

            {/* Floating Glass Bookmark Button */}
            <TouchableOpacity
              style={styles.floatingGlassBookmark}
              activeOpacity={0.8}
              onPress={() => toggleSaved(item.id)}
            >
              <GlassView
                variant={isSaved ? 'maroon' : 'white'}
                intensity={70}
                style={styles.glassCircleInner}
              >
                <Ionicons
                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={14}
                  color={isSaved ? Colors.surface : Colors.primary}
                />
              </GlassView>
            </TouchableOpacity>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardCategory} numberOfLines={1}>
              {item.category} · Size {item.size}
            </Text>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.cardPrice}>
              {item.txType === 'Jual'
                ? `Rp${item.price.toLocaleString('id-ID')}`
                : item.txType === 'Donasi'
                ? 'Gratis (Donasi)'
                : 'Barter (Tukar)'}
            </Text>
            <Text style={styles.cardMeta} numberOfLines={1}>{item.condition} · {item.location}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.cardFooterBtns}>
          <TouchableOpacity
            style={styles.detailCardBtn}
            onPress={() => navigation.navigate('Detail', { product: item })}
          >
            <Text style={styles.detailCardBtnText}>Lihat Detail</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderMobileHeader = () => (
    <View>
      {flash && (
        <View style={[styles.flashBar, flash.type === 'error' ? styles.flashError : styles.flashSuccess]}>
          <Text style={[styles.flashText, { color: flash.type === 'error' ? Colors.errorText : Colors.successText }]}>
            {flash.text}
          </Text>
          <TouchableOpacity onPress={() => setFlash(null)}>
            <Ionicons name="close" size={16} color={Colors.ink} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.catRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
          {(categories.length > 0 ? categories : ['Semua']).map((cat) => {
            const active = selectedCat === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catTab, active && styles.catTabActive]}
                onPress={() => handleSelectCategory(cat)}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.modeRow}>
        {(['Semua', 'Jual', 'Tukar', 'Donasi'] as const).map((m) => {
          const active = modeFilter === m;
          return (
            <TouchableOpacity
              key={m}
              style={[styles.modeBtn, active && styles.modeBtnActive]}
              onPress={() => setModeFilter(m)}
            >
              <Text style={[styles.modeBtnText, active && styles.modeBtnTextActive]}>{m}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  // WEB LAYOUT
  if (isWide) {
    return (
      <SmoothView style={styles.container}>
        {/* Ambient Soft Color Orbs Behind Frosted Glass */}
        <View style={styles.ambientOrbTop} pointerEvents="none" />
        <View style={styles.ambientOrbSide} pointerEvents="none" />

        <WebNavbar navigation={navigation} activeRoute="Home" />

        <View style={styles.webWorkspace}>
          {/* Left Frosted Glass Sidebar */}
          <View style={styles.webSidebar}>
            <TouchableOpacity
              style={styles.sidebarUploadBtn}
              onPress={() => {
                startEditing(null);
                navigation.navigate('Sell');
              }}
            >
              <Ionicons name="add" size={18} color={Colors.surface} />
              <Text style={styles.sidebarUploadText}>Unggah Pakaian</Text>
            </TouchableOpacity>

            <Text style={styles.sidebarSectionTitle}>MODE TRANSAKSI</Text>
            <GlassView variant="white" style={styles.sidebarGroup}>
              {(['Semua', 'Jual', 'Tukar', 'Donasi'] as const).map((m) => {
                const active = modeFilter === m;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[styles.sidebarItem, active && styles.sidebarItemActive]}
                    onPress={() => setModeFilter(m)}
                  >
                    <Text style={[styles.sidebarItemText, active && styles.sidebarItemTextActive]}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </GlassView>

            <Text style={styles.sidebarSectionTitle}>KATEGORI</Text>
            <GlassView variant="white" style={styles.sidebarGroup}>
              {(categories.length > 0 ? categories : ['Semua']).map((cat) => {
                const active = selectedCat === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.sidebarItem, active && styles.sidebarItemActive]}
                    onPress={() => handleSelectCategory(cat)}
                  >
                    <Text style={[styles.sidebarItemText, active && styles.sidebarItemTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </GlassView>
          </View>

          {/* Right Scrollable Product Grid (Scrolls Underneath Floating Glass Navbar) */}
          <View style={styles.webMainCol}>
            {loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.mutedText}>Memuat katalog...</Text>
              </View>
            ) : error ? (
              <View style={[styles.errorBox, { marginTop: 95 }]}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={() => fetchProducts(selectedCat)}>
                  <Text style={styles.retryText}>Muat Ulang</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                key={`web-grid-${numColumns}`}
                style={{ flex: 1, minHeight: 0, overflowY: 'auto' } as any}
                data={visibleProducts}
                numColumns={numColumns}
                keyExtractor={(item) => String(item.id)}
                ListHeaderComponent={
                  <View style={{ paddingTop: 90 }}>
                    {flash && (
                      <View style={[styles.flashBar, { marginHorizontal: 0, marginBottom: 14 }, flash.type === 'error' ? styles.flashError : styles.flashSuccess]}>
                        <Text style={[styles.flashText, { color: flash.type === 'error' ? Colors.errorText : Colors.successText }]}>
                          {flash.text}
                        </Text>
                        <TouchableOpacity onPress={() => setFlash(null)}>
                          <Ionicons name="close" size={16} color={Colors.ink} />
                        </TouchableOpacity>
                      </View>
                    )}

                    <View style={styles.webCatalogTop}>
                      <View>
                        <Text style={styles.webCatalogTitle}>
                          {selectedCat === 'Semua' ? 'Semua Koleksi Pakaian' : selectedCat}
                        </Text>
                        <Text style={styles.webCatalogSub}>
                          Menampilkan {visibleProducts.length} item · Filter: {modeFilter}
                        </Text>
                      </View>
                      <TouchableOpacity style={styles.webSearchShortcut} onPress={() => navigation.navigate('Explore')}>
                        <Ionicons name="search-outline" size={16} color={Colors.primary} />
                        <Text style={styles.webSearchShortcutText}>Cari Kata Kunci</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                }
                renderItem={renderCard}
                columnWrapperStyle={{ justifyContent: 'flex-start', gap: 18 }}
                contentContainerStyle={{ paddingBottom: 56, paddingRight: 4 }}
                showsVerticalScrollIndicator={true}
              />
            )}
          </View>
        </View>
      </SmoothView>
    );
  }

  // MOBILE LAYOUT WITH FROSTED GLASS HEADER & FLOATING DOCK
  return (
    <SmoothView style={styles.container}>
      <View style={styles.ambientOrbTop} pointerEvents="none" />
      <Container style={{ flex: 1, minHeight: 0 }}>
        <GlassView
          variant="white"
          intensity={80}
          style={[styles.mobileGlassHeader, { paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 10 }]}
        >
          <Text style={styles.mobileBrand}>ReWear</Text>
          <View style={styles.mobileHeaderRight}>
            <TouchableOpacity style={styles.headerActionBtn} onPress={openChatInbox}><Ionicons name="chatbubble-ellipses-outline" size={19} color={Colors.primary} />{unreadChatCount > 0 && (<View style={styles.badgeDot}><Text style={styles.badgeDotText}>{unreadChatCount}</Text></View>)}</TouchableOpacity><TouchableOpacity style={styles.headerActionBtn} onPress={() => navigation.navigate('Explore')}>
              <Ionicons name="search-outline" size={19} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionBtn} onPress={() => navigation.navigate('Orders')}>
              <Ionicons name="bag-outline" size={19} color={Colors.primary} />
              {orders.length > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>{orders.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </GlassView>

        {loading && !refreshing ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.mutedText}>Memuat katalog...</Text>
          </View>
        ) : error ? (
          <View style={[styles.errorBox, { marginTop: 80 }]}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => fetchProducts(selectedCat)}>
              <Text style={styles.retryText}>Muat Ulang</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            key="mobile-grid-2"
            style={Platform.OS === 'web' ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any) : { flex: 1 }}
            data={visibleProducts}
            numColumns={2}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={renderMobileHeader()}
            renderItem={renderCard}
            columnWrapperStyle={{ justifyContent: 'flex-start', gap: 12, paddingHorizontal: 16 }}
            contentContainerStyle={{
              paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 60,
              paddingBottom: 96,
            }}
            showsVerticalScrollIndicator={true}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
          />
        )}
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  ambientOrbTop: {
    position: 'absolute',
    top: -90,
    right: -60,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(89, 22, 34, 0.08)',
  },
  ambientOrbSide: {
    position: 'absolute',
    top: 160,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(166, 75, 42, 0.09)',
  },
  // Web
  webWorkspace: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 28,
    gap: 28,
  },
  webSidebar: { width: 230, flexShrink: 0, paddingTop: 90 },
  sidebarUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  sidebarUploadText: { color: Colors.surface, fontSize: 13.5, fontWeight: '700' },
  sidebarSectionTitle: { fontSize: 10.5, letterSpacing: 1.4, fontWeight: '700', color: Colors.inkMuted, marginBottom: 8, marginTop: 6 },
  sidebarGroup: { borderRadius: 14, padding: 6, marginBottom: 16 },
  sidebarItem: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 9 },
  sidebarItemActive: { backgroundColor: 'rgba(89, 22, 34, 0.11)' },
  sidebarItemText: { fontSize: 13, fontWeight: '600', color: Colors.ink, textTransform: 'capitalize' },
  sidebarItemTextActive: { color: Colors.primary, fontWeight: '700' },
  webMainCol: { flex: 1, minHeight: 0 },
  webCatalogTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  webCatalogTitle: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: Colors.ink, textTransform: 'capitalize' },
  webCatalogSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 2 },
  webSearchShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  webSearchShortcutText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  // Mobile Glass Header
  mobileGlassHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassHairline,
  },
  mobileBrand: { fontFamily: Fonts.serif, fontSize: 24, fontWeight: '700', color: Colors.primary },
  mobileHeaderRight: { flexDirection: 'row', gap: 8 },
  headerActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(89, 22, 34, 0.09)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.primary,
    width: 17,
    height: 17,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDotText: { color: Colors.surface, fontSize: 9.5, fontWeight: '700' },
  flashBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 16, marginTop: 10, padding: 11, borderRadius: 10, borderWidth: 1 },
  flashSuccess: { backgroundColor: Colors.successBg, borderColor: Colors.successBorder },
  flashError: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  flashText: { fontSize: 12.5, fontWeight: '600', flex: 1, marginRight: 8 },
  catRow: { borderBottomWidth: 1, borderBottomColor: Colors.hairline, marginBottom: 10 },
  catTab: { paddingVertical: 11, marginRight: 20, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  catTabActive: { borderBottomColor: Colors.primary },
  catText: { fontSize: 13, fontWeight: '600', color: Colors.inkMuted, textTransform: 'capitalize' },
  catTextActive: { color: Colors.primary, fontWeight: '700' },
  modeRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 6, marginBottom: 14 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.hairline, alignItems: 'center' },
  modeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  modeBtnText: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  modeBtnTextActive: { color: Colors.surface, fontWeight: '700' },
  // Product Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 18,
    overflow: 'hidden',
  },
  imgBox: {
    height: 165,
    backgroundColor: Colors.surface,
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  cardImg: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  badgeText: { color: Colors.surface, fontSize: 10, fontWeight: '700' },
  floatingGlassBookmark: {
    position: 'absolute',
    top: 9,
    right: 9,
  },
  glassCircleInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: 12, paddingBottom: 8 },
  cardCategory: { fontSize: 10.5, color: Colors.inkMuted, textTransform: 'capitalize' },
  cardTitle: { fontSize: 13.5, fontWeight: '700', color: Colors.ink, marginTop: 3 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: Colors.primary, marginTop: 4 },
  cardMeta: { fontSize: 11, color: Colors.inkMuted, marginTop: 2 },
  cardFooterBtns: { paddingHorizontal: 12, paddingBottom: 12 },
  detailCardBtn: { backgroundColor: Colors.primarySoft, paddingVertical: 8, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  detailCardBtnText: { fontSize: 11.5, fontWeight: '700', color: Colors.primary },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  mutedText: { marginTop: 10, color: Colors.inkMuted, fontSize: 13 },
  errorBox: { margin: 16, padding: 18, backgroundColor: Colors.errorBg, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: Colors.errorBorder },
  errorText: { color: Colors.errorText, fontSize: 13, textAlign: 'center', marginBottom: 12 },
  retryBtn: { backgroundColor: Colors.primary, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 8 },
  retryText: { color: Colors.surface, fontWeight: '700', fontSize: 12.5 },
});

