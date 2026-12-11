import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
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

interface AnimatedCardProps {
  item: Product;
  index: number;
  isWide: boolean;
  cardWidthPercent: string;
  isSaved: boolean;
  onPressDetail: () => void;
  onToggleSave: () => void;
}

const AnimatedCatalogCard: React.FC<AnimatedCardProps> = ({
  item,
  index,
  isWide,
  cardWidthPercent,
  isSaved,
  onPressDetail,
  onToggleSave,
}) => {
  const entrance = useRef(new Animated.Value(0)).current;
  const hoverScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      toValue: 1,
      duration: 380,
      delay: Math.min(index, 8) * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [item.id]);

  const handleScale = (toValue: number) => {
    Animated.spring(hoverScale, {
      toValue,
      friction: 8,
      tension: 150,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const getBadgeMeta = (type: Product['txType']) => {
    if (type === 'Tukar') {
      return { bg: Colors.badgeTukar, icon: 'swap-horizontal-outline' as const };
    }
    if (type === 'Donasi') {
      return { bg: Colors.badgeDonasi, icon: 'heart-outline' as const };
    }
    return { bg: Colors.badgeJual, icon: 'pricetag-outline' as const };
  };

  const badgeMeta = getBadgeMeta(item.txType);

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  return (
    <Animated.View
      style={[
        styles.card,
        {
          width: cardWidthPercent as any,
          opacity: entrance,
          transform: [{ translateY }, { scale: hoverScale }],
        },
      ]}
    >
      <Pressable
        onPress={onPressDetail}
        onPressIn={() => handleScale(0.985)}
        onPressOut={() => handleScale(1)}
        {...(Platform.OS === 'web'
          ? {
              onHoverIn: () => handleScale(1.015),
              onHoverOut: () => handleScale(1),
            }
          : {})}
      >
        <View style={[styles.imgBox, isWide && { height: 220 }]}>
          <Image source={{ uri: item.image }} style={styles.cardImg} resizeMode="contain" />

          <View style={[styles.badge, { backgroundColor: badgeMeta.bg }]}>
            <Ionicons name={badgeMeta.icon} size={11} color={Colors.surface} />
            <Text style={styles.badgeText}>{item.txType}</Text>
          </View>

          <TouchableOpacity
            style={styles.floatingGlassBookmark}
            activeOpacity={0.8}
            onPress={onToggleSave}
          >
            <GlassView
              variant={isSaved ? 'maroon' : 'white'}
              intensity={75}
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
          <View style={styles.metaTopRow}>
            <Text style={styles.cardCategory} numberOfLines={1}>
              {item.category} · Size {item.size}
            </Text>
          </View>

          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title}
          </Text>

          <Text style={styles.cardPrice}>
            {item.txType === 'Jual'
              ? `Rp${item.price.toLocaleString('id-ID')}`
              : item.txType === 'Donasi'
              ? 'Gratis (Donasi)'
              : 'Barter (Tukar)'}
          </Text>

          <View style={styles.cardSubRow}>
            <Text style={styles.cardMeta} numberOfLines={1}>
              {item.condition} · {item.location}
            </Text>
          </View>

          <View style={styles.sellerTagRow}>
            <Ionicons name="person-circle-outline" size={13} color={Colors.primary} />
            <Text style={styles.sellerTagText} numberOfLines={1}>
              {item.seller}
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.cardFooterBtns}>
        <TouchableOpacity
          style={styles.detailCardBtn}
          activeOpacity={0.85}
          onPress={onPressDetail}
        >
          <Text style={styles.detailCardBtnText}>Lihat Detail</Text>
          <Ionicons name="chevron-forward" size={13} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

/** Ilustrasi Lengkung Lemari Kurasi bergaya minimalis geometris */
const WardrobeArchIllustration: React.FC = () => (
  <View style={styles.archOuterFrame}>
    <View style={styles.archInnerBody}>
      {/* Pintu kiri lemari */}
      <View style={styles.archDoorPanel}>
        <View style={styles.archDoorInnerBorder}>
          <View style={styles.archDoorDiamond} />
        </View>
        <View style={styles.archDoorKnob} />
      </View>

      {/* Pilar tengah / gantungan */}
      <View style={styles.archCenterStrip}>
        <View style={styles.hangerHook} />
        <View style={styles.hangerBar} />
        <View style={styles.archCenterArchCut} />
        <View style={styles.archCenterLattice} />
      </View>

      {/* Pintu kanan lemari */}
      <View style={styles.archDoorPanel}>
        <View style={styles.archDoorInnerBorder}>
          <View style={styles.archDoorDiamond} />
        </View>
        <View style={[styles.archDoorKnob, { alignSelf: 'flex-start', marginLeft: 8 }]} />
      </View>
    </View>
  </View>
);

export default function HomeScreen({ navigation }: { navigation: any }) {
  const {
    products,
    categories,
    orders,
    savedIds,
    toggleSaved,
    startEditing,
    loading,
    error,
    flash,
    setFlash,
    fetchProducts,
    unreadChatCount,
    openChatInbox,
  } = useStore();
  const { isWide, numColumns } = useResponsive();
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [modeFilter, setModeFilter] = useState<'Semua' | 'Jual' | 'Tukar' | 'Donasi'>('Semua');
  const [refreshing, setRefreshing] = useState(false);

  const webScrollRef = useRef<any>(null);
  const mobileListRef = useRef<any>(null);
  const [catalogY, setCatalogY] = useState<number>(520);

  const handleSelectCategory = async (cat: string) => {
    setSelectedCat(cat);
    await fetchProducts(cat);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts(selectedCat);
    setRefreshing(false);
  };

  const scrollToCatalog = () => {
    if (isWide) {
      webScrollRef.current?.scrollTo({ y: catalogY, animated: true });
    } else {
      mobileListRef.current?.scrollToOffset({ offset: catalogY, animated: true });
    }
  };

  const visibleProducts = products.filter(
    (p) => modeFilter === 'Semua' || p.txType === modeFilter
  );

  const cardWidthPercent = numColumns === 3 ? '31.8%' : '48.2%';
  const diamondCount = isWide ? 44 : 18;

  const renderEditorialHero = () => (
    <View style={[styles.editorialHeroWrap, !isWide && styles.editorialHeroWrapMobile]}>
      <View style={[styles.editorialHeroContainer, !isWide && { paddingHorizontal: 18 }]}>
        {/* Bagian Atas: Teks Kiri + Ilustrasi Lengkung Kanan */}
        <View style={[styles.heroTopSplit, !isWide && { flexDirection: 'column', gap: 22 }]}>
          <View style={styles.heroLeftCol}>
            <Text style={styles.heroKicker}>PLATFORM PRELOVED FASHION</Text>

            <Text style={[styles.heroMainHeading, !isWide && { fontSize: 32, lineHeight: 38 }]}>
              <Text style={styles.heroHeadingLight}>ReWear </Text>
              <Text style={styles.heroHeadingGold}>Preloved</Text>
            </Text>

            <Text style={[styles.heroLeadText, !isWide && { fontSize: 13.5, lineHeight: 21 }]}>
              Beri kehidupan kedua pada pakaian berkualitas dari lemari sesama anggota. Beli
              koleksi preloved pilihan, ajukan tukar gaya, atau salurkan donasi langsung ke yang
              membutuhkan.
            </Text>

            <View style={styles.heroButtonsRow}>
              <TouchableOpacity
                style={styles.heroBtnPrimary}
                activeOpacity={0.88}
                onPress={scrollToCatalog}
              >
                <Text style={styles.heroBtnPrimaryText}>Jelajahi katalog</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.heroBtnOutline}
                activeOpacity={0.85}
                onPress={() => {
                  startEditing(null);
                  navigation.navigate('Sell');
                }}
              >
                <Text style={styles.heroBtnOutlineText}>Unggah pakaian</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.heroFeatureTagsRow}>
              {['Jual Preloved', 'Tukar Gaya', 'Donasi Pakaian', 'Kurasi Lokal'].map((label) => (
                <View key={label} style={styles.heroFeatureTag}>
                  <View style={styles.smallGoldDiamond} />
                  <Text style={styles.heroFeatureTagText}>{label}</Text>
                </View>
              ))}
            </View>
          </View>

          {isWide ? (
            <View style={styles.heroRightIllustration}>
              <WardrobeArchIllustration />
            </View>
          ) : (
            <View style={styles.heroIllustrationMobile}>
              <WardrobeArchIllustration />
            </View>
          )}
        </View>

        {/* Pembatas Berlian Horizontal */}
        <View style={styles.diamondDividerRow} pointerEvents="none">
          {Array.from({ length: diamondCount }).map((_, idx) => (
            <View key={idx} style={styles.dividerDiamond} />
          ))}
        </View>

        {/* Panduan 3 Langkah: Pilih · Ajukan · Terima */}
        <View style={[styles.stepsGrid, !isWide && { flexDirection: 'column', gap: 16 }]}>
          <View style={styles.stepItem}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeNumber}>1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Pilih</Text>
              <Text style={styles.stepDesc}>
                Telusuri pakaian preloved untuk dibeli, ditukar, atau diterima sebagai donasi.
              </Text>
            </View>
          </View>

          <View style={styles.stepItem}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeNumber}>2</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Ajukan</Text>
              <Text style={styles.stepDesc}>
                Selesaikan pesanan, ajukan penawaran tukar, atau kirim pesan ke pemilik pakaian.
              </Text>
            </View>
          </View>

          <View style={styles.stepItem}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeNumber}>3</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Terima</Text>
              <Text style={styles.stepDesc}>
                Konfirmasi pengiriman atau titik temu, lalu beri pakaian kesempatan kedua.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  const renderCard = ({ item, index }: { item: Product; index: number }) => (
    <AnimatedCatalogCard
      item={item}
      index={index}
      isWide={isWide}
      cardWidthPercent={cardWidthPercent}
      isSaved={savedIds.includes(item.id)}
      onPressDetail={() => navigation.navigate('Detail', { product: item })}
      onToggleSave={() => toggleSaved(item.id)}
    />
  );

  // Susun baris kartu untuk Web ScrollView agar tidak ada nested FlatList
  const webProductRows: Product[][] = [];
  for (let i = 0; i < visibleProducts.length; i += numColumns) {
    webProductRows.push(visibleProducts.slice(i, i + numColumns));
  }

  // WEB LAYOUT
  if (isWide) {
    return (
      <SmoothView style={styles.container}>
        <WebNavbar navigation={navigation} activeRoute="Home" />

        <ScrollView
          ref={webScrollRef}
          style={{ flex: 1, minHeight: 0, overflowY: 'auto' } as any}
          contentContainerStyle={{ paddingBottom: 64 }}
          showsVerticalScrollIndicator={true}
        >
          {/* Full-bleed Dark Editorial Hero Section */}
          {renderEditorialHero()}

          {/* Catalog Section */}
          <View
            onLayout={(e) => setCatalogY(e.nativeEvent.layout.y - 76)}
            style={styles.webWorkspace}
          >
            {/* Left Frosted Glass Sidebar */}
            <View style={styles.webSidebar}>
              <TouchableOpacity
                style={styles.sidebarUploadBtn}
                activeOpacity={0.88}
                onPress={() => {
                  startEditing(null);
                  navigation.navigate('Sell');
                }}
              >
                <Ionicons name="add-circle-outline" size={18} color={Colors.surface} />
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
                      <Text style={[styles.sidebarItemText, active && styles.sidebarItemTextActive]}>
                        {m}
                      </Text>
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
                      <Text style={[styles.sidebarItemText, active && styles.sidebarItemTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </GlassView>
            </View>

            {/* Right Product Grid */}
            <View style={styles.webMainCol}>
              {flash && (
                <View
                  style={[
                    styles.flashBar,
                    { marginHorizontal: 0, marginTop: 0, marginBottom: 16 },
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

              <View style={styles.webCatalogTop}>
                <View>
                  <Text style={styles.webCatalogEyebrow}>KATALOG KOLEKSI</Text>
                  <Text style={styles.webCatalogTitle}>
                    {selectedCat === 'Semua' ? 'Semua Koleksi Pakaian' : selectedCat}
                  </Text>
                  <Text style={styles.webCatalogSub}>
                    Menampilkan {visibleProducts.length} item · Filter: {modeFilter}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.webSearchShortcut}
                  onPress={() => navigation.navigate('Explore')}
                >
                  <Ionicons name="search-outline" size={16} color={Colors.primary} />
                  <Text style={styles.webSearchShortcutText}>Cari Kata Kunci</Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={styles.mutedText}>Memuat katalog...</Text>
                </View>
              ) : error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                  <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={() => fetchProducts(selectedCat)}
                  >
                    <Text style={styles.retryText}>Muat Ulang</Text>
                  </TouchableOpacity>
                </View>
              ) : visibleProducts.length === 0 ? (
                <View style={styles.emptyCatalogBox}>
                  <Ionicons name="shirt-outline" size={34} color={Colors.inkMuted} />
                  <Text style={styles.emptyCatalogTitle}>Belum ada pakaian di kategori ini</Text>
                  <Text style={styles.emptyCatalogSub}>
                    Coba pilih filter mode transaksi lain atau unggah pakaian pertamamu.
                  </Text>
                </View>
              ) : (
                webProductRows.map((rowItems, rowIndex) => (
                  <View
                    key={`row-${rowIndex}`}
                    style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 18 }}
                  >
                    {rowItems.map((item, colIndex) => (
                      <AnimatedCatalogCard
                        key={String(item.id)}
                        item={item}
                        index={rowIndex * numColumns + colIndex}
                        isWide={isWide}
                        cardWidthPercent={cardWidthPercent}
                        isSaved={savedIds.includes(item.id)}
                        onPressDetail={() => navigation.navigate('Detail', { product: item })}
                        onToggleSave={() => toggleSaved(item.id)}
                      />
                    ))}
                  </View>
                ))
              )}
            </View>
          </View>
        </ScrollView>
      </SmoothView>
    );
  }

  // MOBILE LAYOUT
  const renderMobileHeader = () => (
    <View>
      {renderEditorialHero()}

      {flash && (
        <View
          style={[
            styles.flashBar,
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

      <View
        onLayout={(e) => setCatalogY(e.nativeEvent.layout.y)}
        style={styles.catRow}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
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

  return (
    <SmoothView style={styles.container}>
      <Container style={{ flex: 1, minHeight: 0 }}>
        <GlassView
          variant="white"
          intensity={80}
          style={[
            styles.mobileGlassHeader,
            { paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 10 },
          ]}
        >
          <Text style={styles.mobileBrand}>ReWear</Text>
          <View style={styles.mobileHeaderRight}>
            <TouchableOpacity style={styles.headerActionBtn} onPress={openChatInbox}>
              <Ionicons name="chatbubble-ellipses-outline" size={19} color={Colors.primary} />
              {unreadChatCount > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>{unreadChatCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => navigation.navigate('Explore')}
            >
              <Ionicons name="search-outline" size={19} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => navigation.navigate('Orders')}
            >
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
            ref={mobileListRef}
            key="mobile-grid-2"
            style={
              Platform.OS === 'web'
                ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any)
                : { flex: 1 }
            }
            data={visibleProducts}
            numColumns={2}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={renderMobileHeader()}
            renderItem={renderCard}
            columnWrapperStyle={{ justifyContent: 'flex-start', gap: 12, paddingHorizontal: 16 }}
            contentContainerStyle={{
              paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 56,
              paddingBottom: 96,
            }}
            showsVerticalScrollIndicator={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.primary]}
              />
            }
          />
        )}
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Dark Editorial Hero (Inspired by Peuneujeut Indatu, adapted for ReWear)
  editorialHeroWrap: {
    width: '100%',
    backgroundColor: '#221115',
    paddingTop: 112,
    paddingBottom: 38,
    marginBottom: 30,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(221, 161, 94, 0.18)',
  },
  editorialHeroWrapMobile: {
    paddingTop: 24,
    paddingBottom: 24,
    marginBottom: 10,
  },
  editorialHeroContainer: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 32,
  },
  heroTopSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 36,
  },
  heroLeftCol: {
    flex: 1,
    maxWidth: 620,
  },
  heroKicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    color: '#DDA15E',
    marginBottom: 10,
  },
  heroMainHeading: {
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 56,
    letterSpacing: -0.6,
  },
  heroHeadingLight: {
    color: '#FAF6F2',
  },
  heroHeadingGold: {
    color: '#DDA15E',
  },
  heroLeadText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#D6C8C4',
    marginTop: 16,
    maxWidth: 540,
  },
  heroButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 26,
  },
  heroBtnPrimary: {
    backgroundColor: '#DDA15E',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 8,
  },
  heroBtnPrimaryText: {
    color: '#221115',
    fontSize: 13.5,
    fontWeight: '700',
  },
  heroBtnOutline: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(250, 246, 242, 0.22)',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 8,
  },
  heroBtnOutlineText: {
    color: '#FAF6F2',
    fontSize: 13.5,
    fontWeight: '600',
  },
  heroFeatureTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 18,
    marginTop: 24,
  },
  heroFeatureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  smallGoldDiamond: {
    width: 6,
    height: 6,
    backgroundColor: '#DDA15E',
    transform: [{ rotate: '45deg' }],
  },
  heroFeatureTagText: {
    fontSize: 12.5,
    color: '#B8A6A1',
    fontWeight: '500',
  },

  // Minimalist Arch Wardrobe Illustration
  heroRightIllustration: {
    paddingRight: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIllustrationMobile: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 0.78 }],
    marginVertical: -30,
  },
  archOuterFrame: {
    width: 226,
    height: 274,
    borderTopLeftRadius: 113,
    borderTopRightRadius: 113,
    borderWidth: 2.5,
    borderColor: '#DDA15E',
    padding: 8,
    backgroundColor: '#2A1419',
  },
  archInnerBody: {
    flex: 1,
    borderTopLeftRadius: 104,
    borderTopRightRadius: 104,
    backgroundColor: '#4E262E',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  archDoorPanel: {
    flex: 1,
    paddingTop: 58,
    paddingHorizontal: 10,
    paddingBottom: 14,
    justifyContent: 'space-between',
  },
  archDoorInnerBorder: {
    height: 112,
    borderWidth: 1.5,
    borderColor: '#C58B49',
    alignItems: 'center',
    justifyContent: 'center',
  },
  archDoorDiamond: {
    width: 28,
    height: 28,
    borderWidth: 3.5,
    borderColor: '#DDA15E',
    transform: [{ rotate: '45deg' }],
  },
  archDoorKnob: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DDA15E',
    alignSelf: 'flex-end',
    marginRight: 8,
    marginBottom: 42,
  },
  archCenterStrip: {
    width: 34,
    height: '100%',
    backgroundColor: '#E5C697',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hangerHook: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#4E262E',
    marginBottom: -2,
  },
  hangerBar: {
    width: 22,
    height: 2.5,
    backgroundColor: '#4E262E',
    marginBottom: 120,
  },
  archCenterArchCut: {
    width: 26,
    height: 14,
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    backgroundColor: '#4E262E',
    marginBottom: 8,
  },
  archCenterLattice: {
    width: 26,
    height: 36,
    backgroundColor: '#7A493A',
    borderTopWidth: 2,
    borderColor: '#DDA15E',
  },

  // Horizontal Diamond Divider
  diamondDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 34,
    marginBottom: 26,
    overflow: 'hidden',
  },
  dividerDiamond: {
    width: 7,
    height: 7,
    backgroundColor: '#DDA15E',
    transform: [{ rotate: '45deg' }],
  },

  // 3-Step Guide
  stepsGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 28,
  },
  stepItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
  },
  stepBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#8C5828',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepBadgeNumber: {
    color: '#FAF6F2',
    fontSize: 13,
    fontWeight: '800',
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAF6F2',
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 12.5,
    lineHeight: 19,
    color: '#B8A6A1',
  },

  // Web Catalog Workspace
  webWorkspace: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 32,
    gap: 28,
    alignItems: 'flex-start',
  },
  webSidebar: { width: 230, flexShrink: 0 },
  sidebarUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 13,
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  sidebarUploadText: { color: Colors.surface, fontSize: 13.5, fontWeight: '700' },
  sidebarSectionTitle: {
    fontSize: 10.5,
    letterSpacing: 1.4,
    fontWeight: '700',
    color: Colors.inkMuted,
    marginBottom: 8,
    marginTop: 6,
  },
  sidebarGroup: { borderRadius: 14, padding: 6, marginBottom: 16 },
  sidebarItem: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 9 },
  sidebarItemActive: { backgroundColor: 'rgba(89, 22, 34, 0.11)' },
  sidebarItemText: { fontSize: 13, fontWeight: '600', color: Colors.ink, textTransform: 'capitalize' },
  sidebarItemTextActive: { color: Colors.primary, fontWeight: '700' },
  webMainCol: { flex: 1, minWidth: 0 },
  webCatalogTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  webCatalogEyebrow: {
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 3,
  },
  webCatalogTitle: {
    fontFamily: Fonts.serif,
    fontSize: 23,
    fontWeight: '700',
    color: Colors.ink,
    textTransform: 'capitalize',
  },
  webCatalogSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 3 },
  webSearchShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  webSearchShortcutText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  emptyCatalogBox: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCatalogTitle: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.ink,
    marginTop: 10,
  },
  emptyCatalogSub: {
    fontSize: 12.5,
    color: Colors.inkMuted,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 340,
  },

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
  flashBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  flashSuccess: { backgroundColor: Colors.successBg, borderColor: Colors.successBorder },
  flashError: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  flashText: { fontSize: 12.5, fontWeight: '600', flex: 1, marginRight: 8 },
  catRow: { borderBottomWidth: 1, borderBottomColor: Colors.hairline, marginBottom: 10 },
  catTab: { paddingVertical: 11, marginRight: 20, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  catTabActive: { borderBottomColor: Colors.primary },
  catText: { fontSize: 13, fontWeight: '600', color: Colors.inkMuted, textTransform: 'capitalize' },
  catTextActive: { color: Colors.primary, fontWeight: '700' },
  modeRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 6, marginBottom: 14 },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  modeBtnText: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  modeBtnTextActive: { color: Colors.surface, fontWeight: '700' },

  // Product Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  imgBox: {
    height: 170,
    backgroundColor: '#FAF7F5',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  cardBody: { padding: 13, paddingBottom: 9 },
  metaTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardCategory: { fontSize: 10.5, color: Colors.inkMuted, textTransform: 'capitalize' },
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.ink,
    marginTop: 3,
  },
  cardPrice: { fontSize: 14.5, fontWeight: '800', color: Colors.primary, marginTop: 4 },
  cardSubRow: { marginTop: 3 },
  cardMeta: { fontSize: 11, color: Colors.inkMuted },
  sellerTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 7,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  sellerTagText: { fontSize: 11, fontWeight: '600', color: Colors.primary, flex: 1 },
  cardFooterBtns: { paddingHorizontal: 13, paddingBottom: 13 },
  detailCardBtn: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: Colors.primarySoft,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCardBtnText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  centerBox: { justifyContent: 'center', alignItems: 'center', padding: 36 },
  mutedText: { marginTop: 10, color: Colors.inkMuted, fontSize: 13 },
  errorBox: {
    margin: 16,
    padding: 18,
    backgroundColor: Colors.errorBg,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  errorText: { color: Colors.errorText, fontSize: 13, textAlign: 'center', marginBottom: 12 },
  retryBtn: { backgroundColor: Colors.primary, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 8 },
  retryText: { color: Colors.surface, fontWeight: '700', fontSize: 12.5 },
});