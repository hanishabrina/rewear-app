import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Image,
  Modal,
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
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { Product } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

export default function DetailScreen({ route, navigation }: { route: any; navigation: any }) {
  const {
    products,
    allProducts,
    savedIds,
    toggleSaved,
    flash,
    setFlash,
    showFlash,
    openChatWithProduct,
    currentUser,
    startEditing,
    submitExchangeRequest,
    submitDonationRequest,
  } = useStore();
  const { isWide } = useResponsive();

  const routeProduct: Product | undefined = route.params?.product;
  const product: Product =
    allProducts.find((item) => item.id === routeProduct?.id) || routeProduct || products[0];

  // State Modal Pengajuan Tukar (Barter)
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [selectedOfferedId, setSelectedOfferedId] = useState<number | null>(null);
  const [exchangeMessage, setExchangeMessage] = useState('');
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const [sendingExchange, setSendingExchange] = useState(false);

  // State Modal Pengajuan Donasi
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [recipientName, setRecipientName] = useState(currentUser?.fullName || '');
  const [donationMessage, setDonationMessage] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [donationError, setDonationError] = useState<string | null>(null);
  const [sendingDonation, setSendingDonation] = useState(false);

  // Daftar pakaian milik pengguna yang berstatus tersedia (available) untuk ditawarkan dalam barter
  const myAvailableProducts = useMemo(() => {
    if (!currentUser) return [];
    return allProducts.filter(
      (item) =>
        item.seller === currentUser.username &&
        item.id !== product?.id &&
        (item.availability || 'available') === 'available'
    );
  }, [allProducts, currentUser, product?.id]);

  if (!product) return null;

  const isSaved = savedIds.includes(product.id);
  const isOwnProduct = Boolean(currentUser && product.seller === currentUser.username);
  const availability = product.availability || 'available';
  const isReserved = availability === 'reserved';
  const isCompleted = availability === 'completed';
  const isUnavailable = isReserved || isCompleted;

  const selectedOfferedProduct =
    myAvailableProducts.find((item) => item.id === selectedOfferedId) || null;

  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleGoBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate('HomeList');
    }
  };

  const navigateSafely = (routeName: string, params?: any) => {
    const localRoutes: string[] = navigation?.getState?.()?.routeNames || [];
    if (localRoutes.includes(routeName)) {
      navigation.navigate(routeName, params);
      return;
    }

    const parentNav = navigation?.getParent?.();
    const parentRoutes: string[] = parentNav?.getState?.()?.routeNames || [];
    if (parentRoutes.includes(routeName)) {
      parentNav.navigate(routeName, params);
      return;
    }

    navigation.navigate(routeName, params);
  };

  const handleEditOwnProduct = () => {
    startEditing(product);
    navigateSafely('Sell');
  };

  const openExchangeModal = () => {
    if (!currentUser) {
      showFlash('Silakan masuk terlebih dahulu untuk mengajukan tukar pakaian.', 'error');
      navigateSafely('Login');
      return;
    }
    if (isOwnProduct) {
      showFlash('Anda tidak dapat mengajukan tukar ke pakaian milik Anda sendiri.', 'error');
      return;
    }
    if (isUnavailable) {
      showFlash('Pakaian ini sedang dalam proses transaksi lain.', 'error');
      return;
    }
    setExchangeError(null);
    setSelectedOfferedId(myAvailableProducts[0]?.id ?? null);
    setExchangeMessage('');
    setExchangeModalOpen(true);
  };

  const handleConfirmExchange = async () => {
    setExchangeError(null);
    if (!selectedOfferedProduct) {
      setExchangeError('Pilih salah satu pakaian dari etalase Anda sebagai barang penukar.');
      return;
    }

    setSendingExchange(true);
    const res = await submitExchangeRequest({
      targetProduct: product,
      offeredProduct: selectedOfferedProduct,
      message: exchangeMessage,
    });
    setSendingExchange(false);

    if (!res.ok) {
      setExchangeError(res.message);
      return;
    }

    setExchangeModalOpen(false);
    navigateSafely('Orders');
  };

  const openDonationModal = () => {
    if (!currentUser) {
      showFlash('Silakan masuk terlebih dahulu untuk mengajukan permintaan donasi.', 'error');
      navigateSafely('Login');
      return;
    }
    if (isOwnProduct) {
      showFlash('Anda tidak dapat mengajukan donasi untuk pakaian milik Anda sendiri.', 'error');
      return;
    }
    if (isUnavailable) {
      showFlash('Pakaian donasi ini sedang diproses untuk penerima lain.', 'error');
      return;
    }
    setDonationError(null);
    setRecipientName(currentUser.fullName || '');
    setDonationMessage('');
    setDeliveryNote('');
    setDonationModalOpen(true);
  };

  const handleConfirmDonation = async () => {
    setDonationError(null);
    if (!recipientName.trim()) {
      setDonationError('Nama penerima donasi wajib diisi.');
      return;
    }
    if (!donationMessage.trim()) {
      setDonationError('Tuliskan pesan atau alasan kebutuhan kepada pemberi donasi.');
      return;
    }

    setSendingDonation(true);
    const res = await submitDonationRequest({
      targetProduct: product,
      recipientName,
      message: donationMessage,
      deliveryNote,
    });
    setSendingDonation(false);

    if (!res.ok) {
      setDonationError(res.message);
      return;
    }

    setDonationModalOpen(false);
    navigateSafely('Orders');
  };

  const handlePrimaryAction = () => {
    if (isOwnProduct) {
      handleEditOwnProduct();
      return;
    }
    if (isUnavailable) {
      showFlash('Pakaian ini sedang dalam proses transaksi lain.', 'error');
      return;
    }
    if (product.txType === 'Jual') {
      if (!currentUser) {
        showFlash('Silakan masuk akun terlebih dahulu untuk membeli pakaian ini.', 'error');
        navigateSafely('Login');
        return;
      }
      navigateSafely('Checkout', { product });
    } else if (product.txType === 'Tukar') {
      openExchangeModal();
    } else {
      openDonationModal();
    }
  };

  const actionLabel = isOwnProduct
    ? 'Edit Pakaian Ini'
    : isCompleted
    ? 'Transaksi Selesai'
    : isReserved
    ? 'Sedang Dalam Proses'
    : product.txType === 'Jual'
    ? 'Beli Pakaian Ini'
    : product.txType === 'Tukar'
    ? 'Ajukan Tukar'
    : 'Ajukan Donasi';

  return (
    <SmoothView style={styles.container}>
      <Container style={{ flex: 1, minHeight: 0 }}>
        {isWide ? (
          <WebNavbar navigation={navigation} activeRoute="Home" />
        ) : (
          <GlassView
            variant="white"
            intensity={80}
            style={[
              styles.mobileTopBar,
              { paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 10 },
            ]}
          >
            <TouchableOpacity style={styles.navBackBtn} activeOpacity={0.8} onPress={handleGoBack}>
              <Ionicons name="arrow-back" size={18} color={Colors.primary} />
              <Text style={styles.navBackText}>Kembali</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navSaveBtn, isSaved && styles.navSaveBtnActive]}
              activeOpacity={0.8}
              onPress={() => toggleSaved(product.id)}
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={16}
                color={isSaved ? Colors.surface : Colors.primary}
              />
              <Text style={[styles.navSaveText, isSaved && { color: Colors.surface }]}>
                {isSaved ? 'Tersimpan' : 'Simpan'}
              </Text>
            </TouchableOpacity>
          </GlassView>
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
            paddingTop: isWide ? 82 : (Platform.OS === 'web' ? 0 : StatusBarInset) + 56,
            paddingBottom: isWide ? 40 : 110,
          }}
          showsVerticalScrollIndicator={true}
        >
          <View style={[styles.bodyWrap, isWide && styles.webRowLayout]}>
            <View style={[styles.imageStage, isWide && styles.webImageCol]}>
              <Image
                source={{ uri: product.image }}
                style={[styles.heroImg, isWide && { height: 380 }]}
                resizeMode="contain"
              />
            </View>

            <View style={[styles.contentCol, isWide && styles.webDetailCol]}>
              {isWide && (
                <TouchableOpacity style={styles.breadcrumbBtn} onPress={handleGoBack}>
                  <Ionicons name="arrow-back" size={15} color={Colors.primary} />
                  <Text style={styles.breadcrumbText}>Kembali ke Daftar Katalog</Text>
                </TouchableOpacity>
              )}

              <Text style={styles.categoryLabel}>{product.category.toUpperCase()}</Text>
              <Text style={[styles.title, isWide && { fontSize: 26, lineHeight: 33 }]}>
                {product.title}
              </Text>
              <Text style={[styles.price, isWide && { fontSize: 22 }]}>
                {product.txType === 'Jual'
                  ? `Rp${product.price.toLocaleString('id-ID')}`
                  : product.txType === 'Donasi'
                  ? 'Gratis — Program Donasi'
                  : 'Barter — Tukar Pakaian'}
              </Text>

              {isUnavailable && (
                <View style={styles.statusAlertBox}>
                  <Ionicons name="lock-closed-outline" size={16} color={Colors.primary} />
                  <Text style={styles.statusAlertText}>
                    {isCompleted
                      ? 'Transaksi untuk pakaian ini telah selesai.'
                      : 'Pakaian ini sedang dalam proses transaksi yang disetujui dan sementara tidak menerima pengajuan lain.'}
                  </Text>
                </View>
              )}

              <View style={styles.specTable}>
                <View style={[styles.specCell, styles.borderRight, styles.borderBottom]}>
                  <Text style={styles.specKey}>Kondisi</Text>
                  <Text style={styles.specVal}>{product.condition}</Text>
                </View>
                <View style={[styles.specCell, styles.borderBottom]}>
                  <Text style={styles.specKey}>Ukuran</Text>
                  <Text style={styles.specVal}>{product.size}</Text>
                </View>
                <View style={[styles.specCell, styles.borderRight]}>
                  <Text style={styles.specKey}>Mode Transaksi</Text>
                  <Text style={[styles.specVal, { color: Colors.primary }]}>{product.txType}</Text>
                </View>
                <View style={styles.specCell}>
                  <Text style={styles.specKey}>Lokasi Penyerahan</Text>
                  <Text style={styles.specVal}>{product.location}</Text>
                </View>
              </View>

              <View style={styles.sellerCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {product.seller.replace('@', '')[0].toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sellerName}>{product.seller}</Text>
                  <Text style={styles.muted}>
                    {isOwnProduct ? 'Unggahan Etalase Anda' : 'Pemilik Pakaian'} · {product.location}
                  </Text>
                </View>
                {isOwnProduct ? (
                  <View style={styles.ownerBadge}>
                    <Text style={styles.ownerBadgeText}>Etalase Anda</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.chatSellerInlineBtn}
                    onPress={() => openChatWithProduct(product)}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
                    <Text style={styles.chatSellerInlineText}>Chat</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.sectionHeading}>Deskripsi Produk</Text>
              <Text style={styles.desc}>{product.description}</Text>

              {isWide && (
                <View style={styles.webCtaRow}>
                  {!isOwnProduct && (
                    <TouchableOpacity
                      style={styles.webChatBtn}
                      onPress={() => openChatWithProduct(product)}
                    >
                      <Ionicons name="chatbubble-ellipses-outline" size={17} color={Colors.primary} />
                      <Text style={styles.webSecondaryBtnText}>Chat Pemilik</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[
                      styles.webPrimaryBtn,
                      !isOwnProduct && isUnavailable && styles.disabledBtn,
                    ]}
                    onPress={handlePrimaryAction}
                    disabled={!isOwnProduct && isUnavailable}
                  >
                    <Text style={styles.mainBtnText}>{actionLabel}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.webSecondaryBtn, isSaved && { backgroundColor: Colors.primarySoft }]}
                    onPress={() => toggleSaved(product.id)}
                  >
                    <Ionicons
                      name={isSaved ? 'bookmark' : 'bookmark-outline'}
                      size={17}
                      color={Colors.primary}
                    />
                    <Text style={styles.webSecondaryBtnText}>
                      {isSaved ? 'Tersimpan' : 'Simpan'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {relatedProducts.length > 0 && (
                <View style={styles.relatedBox}>
                  <Text style={styles.sectionHeading}>Pakaian Lainnya</Text>
                  <View style={styles.relatedRow}>
                    {relatedProducts.map((rel) => (
                      <TouchableOpacity
                        key={`rel-${rel.id}`}
                        style={styles.relatedCard}
                        onPress={() => navigation.push('Detail', { product: rel })}
                      >
                        <Image
                          source={{ uri: rel.image }}
                          style={styles.relatedImg}
                          resizeMode="contain"
                        />
                        <Text style={styles.relatedTitle} numberOfLines={1}>
                          {rel.title}
                        </Text>
                        <Text style={styles.relatedPrice}>
                          {rel.txType === 'Jual'
                            ? `Rp${rel.price.toLocaleString('id-ID')}`
                            : rel.txType}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {!isWide && (
          <View style={styles.mobileFooter}>
            <View style={styles.mobileFooterRow}>
              {!isOwnProduct && (
                <TouchableOpacity
                  style={styles.mobileChatBtn}
                  activeOpacity={0.85}
                  onPress={() => openChatWithProduct(product)}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={18} color={Colors.primary} />
                  <Text style={styles.mobileChatText}>Chat</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.mobilePrimaryBtn,
                  !isOwnProduct && isUnavailable && styles.disabledBtn,
                ]}
                activeOpacity={0.85}
                onPress={handlePrimaryAction}
                disabled={!isOwnProduct && isUnavailable}
              >
                <Text style={styles.mainBtnText}>{actionLabel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ============================================================ */}
        {/* MODAL PENGAJUAN TUKAR PAKAIAN (BARTER)                       */}
        {/* ============================================================ */}
        <Modal
          visible={exchangeModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setExchangeModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, isWide && { maxWidth: 560 }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Ajukan Tukar Pakaian</Text>
                  <Text style={styles.modalSub}>
                    Pilih pakaian milik Anda untuk ditukar dengan koleksi {product.seller}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setExchangeModalOpen(false)}>
                  <Ionicons name="close" size={22} color={Colors.ink} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={true}>
                <Text style={styles.modalSectionLabel}>1. Pilih Pakaian Milik Anda *</Text>
                {myAvailableProducts.length === 0 ? (
                  <View style={styles.emptyOfferBox}>
                    <Ionicons name="shirt-outline" size={26} color={Colors.primary} />
                    <Text style={styles.emptyOfferTitle}>
                      Anda belum memiliki pakaian tersedia di etalase
                    </Text>
                    <Text style={styles.emptyOfferSub}>
                      Untuk mengajukan barter, unggah minimal satu pakaian milik Anda terlebih dahulu.
                    </Text>
                    <TouchableOpacity
                      style={styles.goSellBtn}
                      onPress={() => {
                        setExchangeModalOpen(false);
                        startEditing(null);
                        navigateSafely('Sell');
                      }}
                    >
                      <Ionicons name="add-circle-outline" size={16} color={Colors.surface} />
                      <Text style={styles.goSellBtnText}>Unggah Pakaian Penukar</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.offerList}>
                    {myAvailableProducts.map((item) => {
                      const active = item.id === selectedOfferedId;
                      return (
                        <TouchableOpacity
                          key={`offer-${item.id}`}
                          style={[styles.offerCard, active && styles.offerCardActive]}
                          onPress={() => {
                            setSelectedOfferedId(item.id);
                            if (exchangeError) setExchangeError(null);
                          }}
                        >
                          <Image
                            source={{ uri: item.image }}
                            style={styles.offerThumb}
                            resizeMode="contain"
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.offerTitle} numberOfLines={1}>
                              {item.title}
                            </Text>
                            <Text style={styles.offerMeta}>
                              Size {item.size} · {item.condition} · Mode {item.txType}
                            </Text>
                          </View>
                          <Ionicons
                            name={active ? 'radio-button-on' : 'radio-button-off'}
                            size={20}
                            color={active ? Colors.primary : Colors.inkMuted}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                <Text style={styles.modalSectionLabel}>2. Pesan Penawaran kepada Pemilik</Text>
                <TextInput
                  style={[styles.modalInput, { height: 76, textAlignVertical: 'top' }]}
                  placeholder="Contoh: Halo, saya ingin menukar jaket saya yang masih mulus dengan koleksi ini..."
                  multiline
                  value={exchangeMessage}
                  onChangeText={setExchangeMessage}
                />

                <Text style={styles.modalSectionLabel}>3. Ringkasan Pengajuan Barter</Text>
                <View style={styles.summaryBox}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Produk Tujuan:</Text>
                    <Text style={styles.summaryVal} numberOfLines={1}>
                      {product.title}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Pemilik Tujuan:</Text>
                    <Text style={styles.summaryVal}>
                      {product.seller} ({product.location})
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Produk Ditawarkan:</Text>
                    <Text style={[styles.summaryVal, { color: Colors.primary }]} numberOfLines={1}>
                      {selectedOfferedProduct ? selectedOfferedProduct.title : 'Belum dipilih'}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Biaya Transaksi:</Text>
                    <Text style={styles.summaryVal}>Rp0 (Barter tanpa uang)</Text>
                  </View>
                </View>

                {exchangeError && (
                  <View style={styles.modalErrorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color={Colors.errorText} />
                    <Text style={styles.modalErrorText}>{exchangeError}</Text>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setExchangeModalOpen(false)}
                >
                  <Text style={styles.modalCancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalSubmitBtn,
                    (!selectedOfferedProduct || sendingExchange) && { opacity: 0.55 },
                  ]}
                  onPress={handleConfirmExchange}
                  disabled={!selectedOfferedProduct || sendingExchange}
                >
                  <Text style={styles.modalSubmitText}>
                    {sendingExchange ? 'Mengirim...' : 'Kirim Pengajuan'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ============================================================ */}
        {/* MODAL PENGAJUAN DONASI PAKAIAN                               */}
        {/* ============================================================ */}
        <Modal
          visible={donationModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDonationModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, isWide && { maxWidth: 540 }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Ajukan Permintaan Donasi</Text>
                  <Text style={styles.modalSub}>
                    Program berbagi gratis tanpa biaya dari {product.seller}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setDonationModalOpen(false)}>
                  <Ionicons name="close" size={22} color={Colors.ink} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={true}>
                <View style={styles.donationItemPreview}>
                  <Image
                    source={{ uri: product.image }}
                    style={styles.offerThumb}
                    resizeMode="contain"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.offerTitle} numberOfLines={1}>
                      {product.title}
                    </Text>
                    <Text style={styles.offerMeta}>
                      Size {product.size} · {product.condition} · Lokasi: {product.location}
                    </Text>
                    <Text
                      style={[
                        styles.offerMeta,
                        { color: Colors.primary, fontWeight: '700', marginTop: 2 },
                      ]}
                    >
                      Gratis (Rp0) — Pemberi: {product.seller}
                    </Text>
                  </View>
                </View>

                <Text style={styles.modalSectionLabel}>Nama Penerima *</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Nama lengkap penerima donasi"
                  value={recipientName}
                  onChangeText={(val) => {
                    setRecipientName(val);
                    if (donationError) setDonationError(null);
                  }}
                />

                <Text style={styles.modalSectionLabel}>Pesan kepada Pemberi Donasi *</Text>
                <TextInput
                  style={[styles.modalInput, { height: 76, textAlignVertical: 'top' }]}
                  placeholder="Jelaskan kebutuhan atau tujuan penggunaan pakaian donasi ini..."
                  multiline
                  value={donationMessage}
                  onChangeText={(val) => {
                    setDonationMessage(val);
                    if (donationError) setDonationError(null);
                  }}
                />

                <Text style={styles.modalSectionLabel}>Catatan Penyerahan / Alamat (Opsional)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder={`Contoh: Siap jemput langsung di ${product.location}`}
                  value={deliveryNote}
                  onChangeText={setDeliveryNote}
                />

                <View style={[styles.summaryBox, { marginTop: 12 }]}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Pakaian Donasi:</Text>
                    <Text style={styles.summaryVal} numberOfLines={1}>
                      {product.title}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Lokasi Penyerahan:</Text>
                    <Text style={styles.summaryVal}>{product.location}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Biaya Donasi:</Text>
                    <Text style={[styles.summaryVal, { color: Colors.primary }]}>
                      Gratis (Rp0)
                    </Text>
                  </View>
                </View>

                {donationError && (
                  <View style={styles.modalErrorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color={Colors.errorText} />
                    <Text style={styles.modalErrorText}>{donationError}</Text>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setDonationModalOpen(false)}
                >
                  <Text style={styles.modalCancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSubmitBtn, sendingDonation && { opacity: 0.55 }]}
                  onPress={handleConfirmDonation}
                  disabled={sendingDonation}
                >
                  <Text style={styles.modalSubmitText}>
                    {sendingDonation ? 'Mengirim...' : 'Kirim Pengajuan'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    maxWidth: 1080,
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
  mobileTopBar: {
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
  navBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 9,
    backgroundColor: 'rgba(89, 22, 34, 0.1)',
  },
  navBackText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  navSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  navSaveBtnActive: { backgroundColor: Colors.primary },
  navSaveText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  bodyWrap: { width: '100%' },
  webRowLayout: {
    flexDirection: 'row',
    maxWidth: 1160,
    alignSelf: 'center',
    padding: 28,
    gap: 36,
    alignItems: 'flex-start',
  },
  imageStage: {
    backgroundColor: Colors.surface,
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  webImageCol: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.hairline,
    paddingVertical: 32,
  },
  heroImg: { width: '100%', height: 270 },
  contentCol: { padding: 18 },
  webDetailCol: { flex: 1.15, padding: 0 },
  breadcrumbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Colors.primarySoft,
  },
  breadcrumbText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: Colors.inkMuted,
    marginBottom: 4,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.ink,
    lineHeight: 28,
  },
  price: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.primary,
    marginTop: 6,
    marginBottom: 14,
  },
  statusAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primarySoft,
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  statusAlertText: { flex: 1, fontSize: 12.5, color: Colors.primary, fontWeight: '600' },
  specTable: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    overflow: 'hidden',
    marginBottom: 14,
  },
  specCell: { width: '50%', padding: 12 },
  borderRight: { borderRightWidth: 1, borderRightColor: Colors.hairline },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: Colors.hairline },
  specKey: { fontSize: 11, color: Colors.inkMuted, marginBottom: 3 },
  specVal: { fontSize: 13.5, fontWeight: '700', color: Colors.ink, textTransform: 'capitalize' },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Fonts.serif, fontSize: 16, fontWeight: '700', color: Colors.primary },
  sellerName: { fontSize: 14, fontWeight: '700', color: Colors.ink },
  muted: { fontSize: 11.5, color: Colors.inkMuted, marginTop: 1 },
  ownerBadge: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  ownerBadgeText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  chatSellerInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  chatSellerInlineText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.ink,
    marginBottom: 6,
  },
  desc: {
    fontSize: 13.5,
    lineHeight: 21,
    color: Colors.inkMuted,
    marginBottom: 18,
  },
  webCtaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  webChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  webPrimaryBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surface,
  },
  webSecondaryBtnText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  disabledBtn: { opacity: 0.5 },
  mainBtnText: { color: Colors.surface, fontSize: 14, fontWeight: '700' },
  relatedBox: { marginTop: 4 },
  relatedRow: { flexDirection: 'row', gap: 10 },
  relatedCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.hairline,
    padding: 9,
  },
  relatedImg: { width: '100%', height: 78, marginBottom: 6 },
  relatedTitle: { fontSize: 12, fontWeight: '700', color: Colors.ink },
  relatedPrice: { fontSize: 11.5, fontWeight: '700', color: Colors.primary, marginTop: 2 },

  // Mobile Fixed Bottom Action Footer
  mobileFooter: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    zIndex: 40,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 12,
  },
  mobileFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  mobileChatText: { fontSize: 13.5, fontWeight: '700', color: Colors.primary },
  mobilePrimaryBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 12, 16, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  modalTitle: { fontFamily: Fonts.serif, fontSize: 18, fontWeight: '700', color: Colors.ink },
  modalSub: { fontSize: 12, color: Colors.inkMuted, marginTop: 2 },
  modalSectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.ink,
    marginTop: 10,
    marginBottom: 6,
  },
  emptyOfferBox: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  emptyOfferTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyOfferSub: {
    fontSize: 12,
    color: Colors.inkMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  goSellBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
  },
  goSellBtnText: { fontSize: 12, fontWeight: '700', color: Colors.surface },
  offerList: { gap: 8 },
  offerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
  },
  offerCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  offerThumb: {
    width: 46,
    height: 46,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
  },
  offerTitle: { fontSize: 13, fontWeight: '700', color: Colors.ink },
  offerMeta: { fontSize: 11, color: Colors.inkMuted, marginTop: 2 },
  modalInput: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: Colors.ink,
  },
  summaryBox: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  summaryKey: { fontSize: 12, color: Colors.inkMuted },
  summaryVal: { fontSize: 12, fontWeight: '700', color: Colors.ink, flexShrink: 1, textAlign: 'right' },
  modalErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    padding: 10,
    borderRadius: 9,
    marginTop: 10,
  },
  modalErrorText: { fontSize: 12, color: Colors.errorText, flex: 1 },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 13, fontWeight: '700', color: Colors.inkMuted },
  modalSubmitBtn: {
    flex: 1.4,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  modalSubmitText: { fontSize: 13, fontWeight: '700', color: Colors.surface },
  donationItemPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
});