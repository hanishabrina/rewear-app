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

export default function HomeScreen({ navigation }: { navigation: any }) {
  const {
    currentUser,
    logoutUser,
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
  const [catalogY, setCatalogY] = useState<number>(480);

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

  const handleQuickModeSelect = (targetMode: 'Jual' | 'Tukar' | 'Donasi') => {
    setModeFilter((prev) => (prev === targetMode ? 'Semua' : targetMode));
    scrollToCatalog();
  };

  const handleMobileAuthPress = async () => {
    if (currentUser) {
      await logoutUser();
      return;
    }
    const routeNames: string[] = navigation.getState?.()?.routeNames || [];
    if (routeNames.includes('Auth')) {
      navigation.navigate('Auth');
    } else if (routeNames.includes('Login')) {
      navigation.navigate('Login');
    } else {
      await logoutUser();
    }
  };

  const visibleProducts = products.filter(
    (p) => modeFilter === 'Semua' || p.txType === modeFilter
  );

  const firstName = currentUser?.fullName?.split(' ')[0];
  const cardWidthPercent = numColumns === 3 ? '31.8%' : '48.2%';
  const featuredLooks = products.slice(0, 2);

  const renderBoutiqueHero = () => (
    <View style={[styles.heroOuterWrap, !isWide && styles.heroOuterWrapMobile]}>
      <View style={[styles.heroCard, !isWide && styles.heroCardMobile]}>
        {/* Dekorasi lingkaran lembut di sudut */}
        <View style={styles.heroBlobRight} pointerEvents="none" />
        <View style={styles.heroBlobLeft} pointerEvents="none" />

        <View style={[styles.heroContentRow, !isWide && { flexDirection: 'column', gap: 18 }]}>
          {/* Kolom Kiri: Sapaan santai ala toko baju preloved */}
          <View style={styles.heroTextCol}>
            <View style={styles.heroPillBadge}>
              <Ionicons name="sparkles-outline" size={12} color={Colors.primary} />
              <Text style={styles.heroPillText}>
                {firstName
                  ? `HAI ${firstName.toUpperCase()}, YUK BERBURU OUTFIT!`
                  : 'PRELOVED & THRIFT CLOSET'}
              </Text>
            </View>

            <Text style={[styles.heroHeadline, !isWide && { fontSize: 28, lineHeight: 35 }]}>
              Lemari baru,{'\n'}
              <Text style={styles.heroHeadlineAccent}>nggak harus beli baru.</Text>
            </Text>

            <Text style={[styles.heroSubcopy, !isWide && { fontSize: 13.5, lineHeight: 20 }]}>
              Temukan baju preloved kece dari lemari teman-teman ReWear. Bisa langsung angkut,
              tukeran outfit biar nggak bosen, atau berbagi lewat donasi baju layak pakai.
            </Text>

            <View style={styles.heroActionRow}>
              <TouchableOpacity
                style={styles.primaryShopBtn}
                activeOpacity={0.88}
                onPress={scrollToCatalog}
              >
                <Text style={styles.primaryShopBtnText}>Lihat Koleksi</Text>
                <Ionicons name="arrow-down-outline" size={15} color={Colors.surface} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryShopBtn}
                activeOpacity={0.85}
                onPress={() => {
                  startEditing(null);
                  navigation.navigate('Sell');
                }}
              >
                <Ionicons name="add-circle-outline" size={16} color={Colors.primary} />
                <Text style={styles.secondaryShopBtnText}>Titip / Unggah Baju</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.heroMiniStats}>
              <View style={styles.miniStatChip}>
                <View style={styles.greenLiveDot} />
                <Text style={styles.miniStatText}>
                  <Text style={styles.miniStatBold}>{products.length} outfit</Text> siap angkut
                </Text>
              </View>
              <Text style={styles.miniStatDot}>•</Text>
              <Text style={styles.miniStatText}>Bisa Nego & Barter</Text>
            </View>
          </View>

          {/* Kolom Kanan (Web): Kartu Lookbook Pilihan dari Rak */}
          {isWide && (
            <View style={styles.lookbookCol}>
              {featuredLooks.length > 0 ? (
                <View style={styles.lookbookStack}>
                  {featuredLooks.map((item, idx) => (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.9}
                      onPress={() => navigation.navigate('Detail', { product: item })}
                      style={[
                        styles.lookbookCard,
                        idx === 0
                          ? { transform: [{ rotate: '-2.5deg' }], zIndex: 2 }
                          : {
                              transform: [{ rotate: '3deg' }],
                              marginTop: 22,
                              marginLeft: -16,
                              zIndex: 1,
                            },
                      ]}
                    >
                      <View style={styles.lookbookImgWrap}>
                        <Image
                          source={{ uri: item.image }}
                          style={styles.lookbookImg}
                          resizeMode="contain"
                        />
                        <View
                          style={[
                            styles.lookbookTag,
                            {
                              backgroundColor:
                                item.txType === 'Tukar'
                                  ? Colors.badgeTukar
                                  : item.txType === 'Donasi'
                                  ? Colors.badgeDonasi
                                  : Colors.primary,
                            },
                          ]}
                        >
                          <Text style={styles.lookbookTagText}>
                            {item.txType === 'Jual'
                              ? `Rp${item.price.toLocaleString('id-ID')}`
                              : item.txType}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.lookbookTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.lookbookMeta} numberOfLines={1}>
                        Size {item.size} · {item.seller}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={styles.lookbookPlaceholder}>
                  <Ionicons name="shirt-outline" size={34} color={Colors.primary} />
                  <Text style={styles.lookbookPlaceholderText}>Kurasi Lemari Harian</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>

      {/* 3 Kartu Mode Santai (Klik untuk langsung filter katalog) */}
      {isWide && (
        <View style={styles.quickModeGrid}>
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => handleQuickModeSelect('Jual')}
            style={[
              styles.quickModeCard,
              modeFilter === 'Jual' && styles.quickModeCardActive,
            ]}
          >
            <View style={[styles.quickModeIconBox, { backgroundColor: Colors.primary }]}>
              <Ionicons name="pricetag-outline" size={17} color={Colors.surface} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickModeTitle}>Thrifting / Beli</Text>
              <Text style={styles.quickModeSub}>Outfit kece dengan harga ramah kantong.</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.inkMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => handleQuickModeSelect('Tukar')}
            style={[
              styles.quickModeCard,
              modeFilter === 'Tukar' && styles.quickModeCardActive,
            ]}
          >
            <View style={[styles.quickModeIconBox, { backgroundColor: Colors.badgeTukar }]}>
              <Ionicons name="swap-horizontal-outline" size={17} color={Colors.surface} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickModeTitle}>Tukar Koleksi</Text>
              <Text style={styles.quickModeSub}>Bosen sama isi lemari? Barter aja!</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.inkMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => handleQuickModeSelect('Donasi')}
            style={[
              styles.quickModeCard,
              modeFilter === 'Donasi' && styles.quickModeCardActive,
            ]}
          >
            <View style={[styles.quickModeIconBox, { backgroundColor: Colors.badgeDonasi }]}>
              <Ionicons name="heart-outline" size={17} color={Colors.surface} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickModeTitle}>Berbagi / Donasi</Text>
              <Text style={styles.quickModeSub}>Baju gratis buat yang lagi butuh.</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.inkMuted} />
          </TouchableOpacity>
        </View>
      )}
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

  // Susun baris kartu untuk Web ScrollView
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
          contentContainerStyle={{ paddingTop: 100, paddingBottom: 64 }}
          showsVerticalScrollIndicator={true}
        >
          {/* Boutique Welcome Hero */}
          {renderBoutiqueHero()}

          {/* Catalog Workspace */}
          <View
            onLayout={(e) => setCatalogY(e.nativeEvent.layout.y - 84)}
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

              <Text style={styles.sidebarSectionTitle}>PILIH CARA DAPAT</Text>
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

              <Text style={styles.sidebarSectionTitle}>KATEGORI BAJU</Text>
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
                  <Text style={styles.webCatalogEyebrow}>ETALASE PRELOVED</Text>
                  <Text style={styles.webCatalogTitle}>
                    {selectedCat === 'Semua' ? 'Lagi Hangat di Rak' : selectedCat}
                  </Text>
                  <Text style={styles.webCatalogSub}>
                    Ada {visibleProducts.length} item kece · Filter: {modeFilter}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.webSearchShortcut}
                  onPress={() => navigation.navigate('Explore')}
                >
                  <Ionicons name="search-outline" size={16} color={Colors.primary} />
                  <Text style={styles.webSearchShortcutText}>Cari Outfit</Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={styles.mutedText}>Menyiapkan rak pakaian...</Text>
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
                  <Text style={styles.emptyCatalogTitle}>Rak ini masih kosong nih</Text>
                  <Text style={styles.emptyCatalogSub}>
                    Coba ganti filter di samping atau jadilah yang pertama unggah baju di kategori ini!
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
      {renderBoutiqueHero()}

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
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={Colors.primary} />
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
              <Ionicons name="search-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => navigation.navigate('Orders')}
            >
              <Ionicons name="bag-outline" size={18} color={Colors.primary} />
              {orders.length > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>{orders.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mobileAuthBtn}
              activeOpacity={0.85}
              onPress={handleMobileAuthPress}
            >
              <Ionicons
                name={currentUser ? 'log-out-outline' : 'log-in-outline'}
                size={16}
                color={Colors.primary}
              />
              <Text style={styles.mobileAuthBtnText}>
                {currentUser ? 'Keluar' : 'Masuk'}
              </Text>
            </TouchableOpacity>
          </View>
        </GlassView>

        {loading && !refreshing ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.mutedText}>Menyiapkan rak pakaian...</Text>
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
              paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 60,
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

  // Casual Preloved Boutique Hero
  heroOuterWrap: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 32,
    marginBottom: 26,
  },
  heroOuterWrapMobile: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  heroCard: {
    backgroundColor: '#FFFDFB',
    borderRadius: 24,
    paddingVertical: 34,
    paddingHorizontal: 38,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.12)',
    overflow: 'hidden',
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
  },
  heroCardMobile: {
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  heroBlobRight: {
    position: 'absolute',
    right: -60,
    top: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(89, 22, 34, 0.06)',
  },
  heroBlobLeft: {
    position: 'absolute',
    left: -50,
    bottom: -70,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(221, 161, 94, 0.11)',
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 28,
  },
  heroTextCol: {
    flex: 1,
    maxWidth: 560,
  },
  heroPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  heroPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.primary,
  },
  heroHeadline: {
    fontFamily: Fonts.serif,
    fontSize: 38,
    fontWeight: '700',
    color: Colors.ink,
    lineHeight: 45,
    letterSpacing: -0.4,
  },
  heroHeadlineAccent: {
    color: Colors.primary,
  },
  heroSubcopy: {
    fontSize: 14.5,
    lineHeight: 22.5,
    color: Colors.inkMuted,
    marginTop: 12,
  },
  heroActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 22,
  },
  primaryShopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  primaryShopBtnText: {
    color: Colors.surface,
    fontSize: 13.5,
    fontWeight: '700',
  },
  secondaryShopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.25)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  secondaryShopBtnText: {
    color: Colors.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  heroMiniStats: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 18,
  },
  miniStatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#2E7D32',
  },
  miniStatText: {
    fontSize: 12.5,
    color: Colors.inkMuted,
  },
  miniStatBold: {
    fontWeight: '700',
    color: Colors.ink,
  },
  miniStatDot: {
    fontSize: 12,
    color: Colors.inkMuted,
  },

  // Boutique Lookbook Preview Stack (Right Side on Web)
  lookbookCol: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 8,
  },
  lookbookStack: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  lookbookCard: {
    width: 182,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  lookbookImgWrap: {
    height: 156,
    backgroundColor: '#FAF7F5',
    borderRadius: 11,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 9,
  },
  lookbookImg: {
    width: '100%',
    height: '100%',
  },
  lookbookTag: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  lookbookTagText: {
    color: Colors.surface,
    fontSize: 10,
    fontWeight: '700',
  },
  lookbookTitle: {
    fontFamily: Fonts.serif,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.ink,
  },
  lookbookMeta: {
    fontSize: 10.5,
    color: Colors.inkMuted,
    marginTop: 2,
  },
  lookbookPlaceholder: {
    width: 220,
    height: 200,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  lookbookPlaceholderText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },

  // 3 Interactive Quick Mode Cards
  quickModeGrid: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 14,
  },
  quickModeCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.hairline,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  quickModeCardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#FFF8F6',
  },
  quickModeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickModeTitle: {
    fontFamily: Fonts.serif,
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.ink,
  },
  quickModeSub: {
    fontSize: 12,
    color: Colors.inkMuted,
    marginTop: 2,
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
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassHairline,
  },
  mobileBrand: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: Colors.primary },
  mobileHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(89, 22, 34, 0.09)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileAuthBtn: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(89, 22, 34, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mobileAuthBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  badgeDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDotText: { color: Colors.surface, fontSize: 9, fontWeight: '700' },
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