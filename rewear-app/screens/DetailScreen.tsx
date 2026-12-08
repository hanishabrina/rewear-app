import React, { useMemo, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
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

  const [showStackTools, setShowStackTools] = useState(false);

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
  const nextProduct = relatedProducts[0] || product;

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('HomeList');
    }
  };

  const handleEditOwnProduct = () => {
    startEditing(product);
    navigation.navigate('Sell');
  };

  const openExchangeModal = () => {
    if (!currentUser) {
      showFlash('Silakan masuk terlebih dahulu untuk mengajukan tukar pakaian.', 'error');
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
    navigation.navigate('Orders');
  };

  const openDonationModal = () => {
    if (!currentUser) {
      showFlash('Silakan masuk terlebih dahulu untuk mengajukan permintaan donasi.', 'error');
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
    navigation.navigate('Orders');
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
      navigation.navigate('Checkout', { product });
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
            intensity={75}
            style={[styles.mobileTopBar, { paddingTop: (Platform.OS === 'web' ? 0 : StatusBarInset) + 10 }]}
          >
            <TouchableOpacity style={styles.navBackBtn} onPress={handleGoBack}>
              <Ionicons name="arrow-back" size={18} color={Colors.primary} />
              <Text style={styles.navBackText}>Kembali</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navSaveBtn, isSaved && styles.navSaveBtnActive]}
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
          style={Platform.OS === 'web' ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any) : { flex: 1 }}
          contentContainerStyle={{
            paddingTop: isWide ? 82 : (Platform.OS === 'web' ? 0 : StatusBarInset) + 56,
            paddingBottom: isWide ? 40 : 145,
          }}
          showsVerticalScrollIndicator={true}
        >
          <View style={[styles.bodyWrap, isWide && styles.webRowLayout]}>
            <View style={[styles.imageStage, isWide && styles.webImageCol]}>
              <Image source={{ uri: product.image }} style={[styles.heroImg, isWide && { height: 380 }]} resizeMode="contain" />
            </View>

            <View style={[styles.contentCol, isWide && styles.webDetailCol]}>
              {isWide && (
                <TouchableOpacity style={styles.breadcrumbBtn} onPress={handleGoBack}>
                  <Ionicons name="arrow-back" size={15} color={Colors.primary} />
                  <Text style={styles.breadcrumbText}>Kembali ke Daftar Katalog</Text>
                </TouchableOpacity>
              )}

              <Text style={styles.categoryLabel}>{product.category.toUpperCase()}</Text>
              <Text style={[styles.title, isWide && { fontSize: 26, lineHeight: 33 }]}>{product.title}</Text>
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
                  <Text style={styles.avatarText}>{product.seller.replace('@', '')[0].toUpperCase()}</Text>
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
                    <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={17} color={Colors.primary} />
                    <Text style={styles.webSecondaryBtnText}>{isSaved ? 'Tersimpan' : 'Simpan'}</Text>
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
                        <Image source={{ uri: rel.image }} style={styles.relatedImg} resizeMode="contain" />
                        <Text style={styles.relatedTitle} numberOfLines={1}>{rel.title}</Text>
                        <Text style={styles.relatedPrice}>
                          {rel.txType === 'Jual' ? `Rp${rel.price.toLocaleString('id-ID')}` : rel.txType}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <TouchableOpacity style={styles.stackToggle} onPress={() => setShowStackTools(!showStackTools)}>
                <Text style={styles.stackToggleText}>Uji Navigasi Stack (push / popToTop)</Text>
                <Ionicons name={showStackTools ? 'chevron-up' : 'chevron-down'} size={16} color={Colors.inkMuted} />
              </TouchableOpacity>

              {showStackTools && (
                <View style={styles.stackDrawer}>
                  <TouchableOpacity
                    style={styles.stackBtn}
                    onPress={() => navigation.push('Detail', { product: nextProduct })}
                  >
                    <Text style={styles.stackBtnText}>Buka Item Berikutnya (navigation.push)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.stackBtnOutline} onPress={() => navigation.popToTop()}>
                    <Text style={styles.stackBtnOutlineText}>Kembali ke Katalog Utama (popToTop)</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {!isWide && (
          <GlassView variant="white" intensity={80} style={styles.mobileGlassFooter}>
            <View style={styles.mobileFooterRow}>
              {!isOwnProduct && (
                <TouchableOpacity
                  style={styles.mobileChatBtn}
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
                onPress={handlePrimaryAction}
                disabled={!isOwnProduct && isUnavailable}
              >
                <Text style={styles.mainBtnText}>{actionLabel}</Text>
              </TouchableOpacity>
            </View>
          </GlassView>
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
                        navigation.navigate('Sell');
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
                          <Image source={{ uri: item.image }} style={styles.offerThumb} resizeMode="contain" />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.offerTitle} numberOfLines={1}>{item.title}</Text>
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
                    <Text style={styles.summaryVal} numberOfLines={1}>{product.title}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Pemilik Tujuan:</Text>
                    <Text style={styles.summaryVal}>{product.seller} ({product.location})</Text>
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
                  <Image source={{ uri: product.image }} style={styles.offerThumb} resizeMode="contain" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.offerTitle} numberOfLines={1}>{product.title}</Text>
                    <Text style={styles.offerMeta}>
                      Size {product.size} · {product.condition} · Lokasi: {product.location}
                    </Text>
                    <Text style={[styles.offerMeta, { color: Colors.primary, fontWeight: '700', marginTop: 2 }]}>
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
                    <Text style={styles.summaryVal} numberOfLines={1}>{product.title}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Lokasi Penyerahan:</Text>
                    <Text style={styles.summaryVal}>{product.location}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryKey}>Biaya Donasi:</Text>
                    <Text style={[styles.summaryVal, { color: Colors.primary }]}>Gratis (Rp0)</Text>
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
  navBackBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 9, backgroundColor: 'rgba(89, 22, 34, 0.1)' },
  navBackText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  navSaveBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 9, borderWidth: 1, borderColor: Colors.primary, backgroundColor: 'rgba(255,255,255,0.6)' },
  navSaveBtnActive: { backgroundColor: Colors.primary },
  navSaveText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  bodyWrap: { width: '100%' },
  webRowLayout: { flexDirection: 'row', maxWidth: 1160, alignSelf: 'center', padding: 28, gap: 36, alignItems: 'flex-start' },
  imageStage: { backgroundColor: Colors.surface, paddingVertical: 26, paddingHorizontal: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: Colors.hairline },
  webImageCol: { flex: 1, borderRadius: 12, borderWidth: 1, borderColor: Colors.hairline, padding: 32 },
  webDetailCol: { flex: 1.15, padding: 0 },
  breadcrumbBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: Colors.primarySoft, marginBottom: 14 },
  breadcrumbText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  heroImg: { width: '100%', height: 250 },
  contentCol: { padding: 18 },
  categoryLabel: { fontSize: 10.5, letterSpacing: 1.2, fontWeight: '700', color: Colors.inkMuted, marginBottom: 4 },
  title: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: Colors.ink, lineHeight: 29 },
  price: { fontSize: 19, fontWeight: '800', color: Colors.primary, marginTop: 8 },
  statusAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 8,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  statusAlertText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: Colors.primary, lineHeight: 18 },
  specTable: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: Colors.surface, borderRadius: 10, borderWidth: 1, borderColor: Colors.hairline, marginTop: 16 },
  specCell: { width: '50%', padding: 12 },
  borderRight: { borderRightWidth: 1, borderRightColor: Colors.hairline },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: Colors.hairline },
  specKey: { fontSize: 11, color: Colors.inkMuted, marginBottom: 3 },
  specVal: { fontSize: 13.5, fontWeight: '700', color: Colors.ink },
  sellerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: Colors.hairline, marginVertical: 16, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 9, backgroundColor: Colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontFamily: Fonts.serif, fontSize: 17, fontWeight: '700', color: Colors.primary },
  sellerName: { fontSize: 14, fontWeight: '700', color: Colors.ink },
  muted: { fontSize: 12, color: Colors.inkMuted, marginTop: 2 },
  ownerBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: Colors.primarySoft },
  ownerBadgeText: { fontSize: 11.5, fontWeight: '700', color: Colors.primary },
  chatSellerInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  chatSellerInlineText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  sectionHeading: { fontSize: 13, fontWeight: '700', color: Colors.ink, marginBottom: 8 },
  desc: { fontSize: 13.5, color: Colors.inkMuted, lineHeight: 21 },
  webCtaRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  webChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  webPrimaryBtn: { flex: 1, backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  disabledBtn: { backgroundColor: Colors.inkMuted, opacity: 0.7 },
  webSecondaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: Colors.primary, backgroundColor: Colors.surface },
  webSecondaryBtnText: { color: Colors.primary, fontWeight: '700', fontSize: 13.5 },
  relatedBox: { marginTop: 24, paddingTop: 18, borderTopWidth: 1, borderTopColor: Colors.hairline },
  relatedRow: { flexDirection: 'row', gap: 10 },
  relatedCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: 10, padding: 8, borderWidth: 1, borderColor: Colors.hairline },
  relatedImg: { width: '100%', height: 64, marginBottom: 6 },
  relatedTitle: { fontSize: 11.5, fontWeight: '700', color: Colors.ink },
  relatedPrice: { fontSize: 11.5, fontWeight: '700', color: Colors.primary, marginTop: 2 },
  stackToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.hairline },
  stackToggleText: { fontSize: 12, fontWeight: '600', color: Colors.inkMuted },
  stackDrawer: { gap: 8, paddingTop: 4 },
  stackBtn: { backgroundColor: Colors.primarySoft, paddingVertical: 11, borderRadius: 8, alignItems: 'center' },
  stackBtnText: { color: Colors.primary, fontWeight: '700', fontSize: 12.5 },
  stackBtnOutline: { borderWidth: 1, borderColor: Colors.hairline, backgroundColor: Colors.surface, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  stackBtnOutlineText: { color: Colors.inkMuted, fontWeight: '600', fontSize: 12 },
  mobileGlassFooter: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 88 : 80,
    zIndex: 35,
    padding: 8,
    borderRadius: 14,
  },
  mobileFooterRow: { flexDirection: 'row', gap: 8 },
  mobileChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  mobileChatText: { color: Colors.primary, fontWeight: '700', fontSize: 13.5 },
  mobilePrimaryBtn: { flex: 1, backgroundColor: Colors.primary, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  mainBtnText: { color: Colors.surface, fontWeight: '700', fontSize: 14.5 },

  // Gaya Modal Barter & Donasi
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 10, 14, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.hairline,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  modalTitle: { fontFamily: Fonts.serif, fontSize: 19, fontWeight: '700', color: Colors.primary },
  modalSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 2 },
  modalSectionLabel: { fontSize: 12.5, fontWeight: '700', color: Colors.ink, marginTop: 14, marginBottom: 6 },
  offerList: { gap: 8 },
  offerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
  },
  offerCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  offerThumb: { width: 46, height: 52, borderRadius: 6, backgroundColor: Colors.surface },
  offerTitle: { fontSize: 13.5, fontWeight: '700', color: Colors.ink },
  offerMeta: { fontSize: 11.5, color: Colors.inkMuted, marginTop: 2 },
  emptyOfferBox: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    gap: 6,
  },
  emptyOfferTitle: { fontSize: 13, fontWeight: '700', color: Colors.ink, textAlign: 'center' },
  emptyOfferSub: { fontSize: 12, color: Colors.inkMuted, textAlign: 'center', lineHeight: 17 },
  goSellBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 6,
  },
  goSellBtnText: { color: Colors.surface, fontSize: 12.5, fontWeight: '700' },
  modalInput: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 8,
    padding: 11,
    fontSize: 13.5,
    color: Colors.ink,
  },
  donationItemPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    marginTop: 12,
    borderRadius: 9,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  summaryBox: {
    backgroundColor: Colors.background,
    borderRadius: 9,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
    gap: 6,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  summaryKey: { fontSize: 12, color: Colors.inkMuted },
  summaryVal: { fontSize: 12.5, fontWeight: '700', color: Colors.ink, flexShrink: 1, textAlign: 'right' },
  modalErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  modalErrorText: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.errorText },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 13, fontWeight: '700', color: Colors.inkMuted },
  modalSubmitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  modalSubmitText: { fontSize: 13.5, fontWeight: '700', color: Colors.surface },
});