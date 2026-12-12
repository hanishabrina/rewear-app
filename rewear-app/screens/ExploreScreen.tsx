import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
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

export default function ExploreScreen({ navigation }: { navigation: any }) {
  const { products, savedIds, toggleSaved } = useStore();
  const { isWide, numColumns } = useResponsive();

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'Semua' | 'Jual' | 'Tukar' | 'Donasi'>('Semua');
  const [sizeFilter, setSizeFilter] = useState<'Semua' | 'S' | 'M' | 'L' | 'XL' | 'All Size'>('Semua');
  const [sortBy, setSortBy] = useState<'default' | 'priceAsc' | 'priceDesc'>('default');

  const handleBackToCatalog = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  const filtered = products
    .filter((p) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      const matchMode = mode === 'Semua' || p.txType === mode;
      const matchSize = sizeFilter === 'Semua' || p.size === sizeFilter;
      return matchQuery && matchMode && matchSize;
    })
    .sort((a, b) => {
      if (sortBy === 'priceAsc') return a.price - b.price;
      if (sortBy === 'priceDesc') return b.price - a.price;
      return 0;
    });

  const getBadgeColor = (type: Product['txType']) => {
    if (type === 'Tukar') return Colors.badgeTukar;
    if (type === 'Donasi') return Colors.badgeDonasi;
    return Colors.badgeJual;
  };

  const cardWidthPercent = numColumns === 3 ? '31.8%' : '48.2%';

  const renderCard = ({ item }: { item: Product }) => {
    const isSaved = savedIds.includes(item.id);
    return (
      <View style={[styles.card, { width: cardWidthPercent as any }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Home', { screen: 'Detail', params: { product: item } })}
        >
          <View style={[styles.imgBox, isWide && { height: 210 }]}>
            <Image source={{ uri: item.image }} style={styles.cardImg} resizeMode="contain" />
            <View style={[styles.badge, { backgroundColor: getBadgeColor(item.txType) }]}>
              <Text style={styles.badgeText}>{item.txType}</Text>
            </View>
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
            onPress={() => navigation.navigate('Home', { screen: 'Detail', params: { product: item } })}
          >
            <Text style={styles.detailCardBtnText}>Lihat Detail</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderFilterControls = () => (
    <View style={[styles.topInner, isWide && { maxWidth: 1200, alignSelf: 'center' }]}>
      {!isWide && (
        <View style={styles.mobileNavHeader}>
          <TouchableOpacity
            style={styles.mobileBackBtn}
            activeOpacity={0.8}
            onPress={handleBackToCatalog}
          >
            <Ionicons name="arrow-back" size={17} color={Colors.primary} />
            <Text style={styles.mobileBackBtnText}>Kembali</Text>
          </TouchableOpacity>

          <Text style={styles.mobileHeading} numberOfLines={1}>
            Cari & Filter
          </Text>

          <TouchableOpacity
            style={styles.mobileCatalogBtn}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Home')}
          >
            <Ionicons name="grid-outline" size={14} color={Colors.primary} />
            <Text style={styles.mobileCatalogBtnText}>Katalog</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={Colors.inkMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama pakaian, bahan, atau kota..."
          placeholderTextColor={Colors.inkMuted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.inkMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterRow}>
        {(['Semua', 'Jual', 'Tukar', 'Donasi'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.chip, mode === m && styles.chipActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.filterRow}>
        {(['Semua', 'S', 'M', 'L', 'XL', 'All Size'] as const).map((sz) => (
          <TouchableOpacity
            key={sz}
            style={[styles.chipSmall, sizeFilter === sz && styles.chipActive]}
            onPress={() => setSizeFilter(sz)}
          >
            <Text style={[styles.chipText, sizeFilter === sz && styles.chipTextActive]}>
              {sz === 'Semua' ? 'Semua Ukuran' : sz}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.sortChip}
          onPress={() =>
            setSortBy((prev) => (prev === 'default' ? 'priceAsc' : prev === 'priceAsc' ? 'priceDesc' : 'default'))
          }
        >
          <Ionicons name="swap-vertical-outline" size={14} color={Colors.primary} />
          <Text style={styles.sortChipText}>
            {sortBy === 'default' ? 'Urutan Default' : sortBy === 'priceAsc' ? 'Harga Terendah' : 'Harga Tertinggi'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SmoothView style={styles.container}>
      <View style={styles.ambientOrbTop} pointerEvents="none" />
      <Container style={{ flex: 1, minHeight: 0 }}>
        {isWide && <WebNavbar navigation={navigation} activeRoute="Explore" />}

        {isWide ? (
          <View style={styles.webFilterBar}>
            <GlassView variant="white" style={styles.webGlassFilterBox}>
              {renderFilterControls()}
            </GlassView>
          </View>
        ) : (
          <GlassView
            variant="white"
            intensity={80}
            style={[styles.mobileTopArea, { paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 12 }]}
          >
            {renderFilterControls()}
          </GlassView>
        )}

        <View style={[styles.listWrap, isWide && { maxWidth: 1200, alignSelf: 'center', width: '100%', paddingHorizontal: 28 }]}>
          <Text style={[styles.resultCount, !isWide && { paddingHorizontal: 16 }]}>
            Ditemukan {filtered.length} pakaian
          </Text>

          <FlatList
            key={`explore-grid-${numColumns}`}
            style={Platform.OS === 'web' ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any) : { flex: 1 }}
            data={filtered}
            numColumns={numColumns}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderCard}
            columnWrapperStyle={{
              justifyContent: 'flex-start',
              gap: isWide ? 18 : 12,
              paddingHorizontal: isWide ? 0 : 16,
            }}
            contentContainerStyle={{ paddingBottom: isWide ? 48 : 96 }}
            showsVerticalScrollIndicator={true}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>Tidak ada pakaian yang sesuai dengan filter pencarian.</Text>
              </View>
            }
          />
        </View>
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  ambientOrbTop: {
    position: 'absolute',
    top: -80,
    right: -50,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(89, 22, 34, 0.08)',
  },
  webFilterBar: {
    paddingTop: 88,
    paddingHorizontal: 28,
    width: '100%',
    maxWidth: 1256,
    alignSelf: 'center',
  },
  webGlassFilterBox: {
    borderRadius: 16,
    padding: 18,
  },
  mobileTopArea: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassHairline,
    zIndex: 20,
  },
  topInner: { width: '100%' },
  mobileNavHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  mobileBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  mobileBackBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileHeading: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
    flex: 1,
  },
  mobileCatalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  mobileCatalogBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: Colors.ink },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 6 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 1, borderColor: Colors.hairline },
  chipSmall: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 1, borderColor: Colors.hairline },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  chipTextActive: { color: Colors.surface, fontWeight: '700' },
  sortChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 8, backgroundColor: Colors.primarySoft, marginLeft: 'auto' },
  sortChipText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  listWrap: { flex: 1, minHeight: 0, paddingTop: 14 },
  resultCount: { fontSize: 12.5, fontWeight: '600', color: Colors.inkMuted, marginBottom: 12 },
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
  badge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  badgeText: { color: Colors.surface, fontSize: 10, fontWeight: '700' },
  floatingGlassBookmark: { position: 'absolute', top: 9, right: 9 },
  glassCircleInner: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 12, paddingBottom: 8 },
  cardCategory: { fontSize: 10.5, color: Colors.inkMuted, textTransform: 'capitalize' },
  cardTitle: { fontSize: 13.5, fontWeight: '700', color: Colors.ink, marginTop: 3 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: Colors.primary, marginTop: 4 },
  cardMeta: { fontSize: 11, color: Colors.inkMuted, marginTop: 2 },
  cardFooterBtns: { paddingHorizontal: 12, paddingBottom: 12 },
  detailCardBtn: { backgroundColor: Colors.primarySoft, paddingVertical: 8, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  detailCardBtnText: { fontSize: 11.5, fontWeight: '700', color: Colors.primary },
  emptyBox: { padding: 36, alignItems: 'center' },
  emptyText: { fontSize: 13.5, color: Colors.inkMuted, textAlign: 'center' },
});