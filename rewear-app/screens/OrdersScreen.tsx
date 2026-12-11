import React, { useMemo, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import SmoothView from '../components/SmoothView';
import WebNavbar from '../components/WebNavbar';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import { DonationRequest, ExchangeRequest, OrderItem, RequestStatus } from '../types/rewear';

const Container = Platform.OS === 'web' ? View : SafeAreaView;

type MainTab = 'jual' | 'tukar' | 'donasi';
type DirectionFilter = 'all' | 'incoming' | 'outgoing';

const STATUS_META: Record<
  RequestStatus,
  { label: string; bg: string; border: string; text: string }
> = {
  Pending: {
    label: 'Menunggu Persetujuan',
    bg: '#FFF8E7',
    border: '#E6C675',
    text: '#8A5A00',
  },
  Accepted: {
    label: 'Diterima (Dalam Proses)',
    bg: Colors.successBg,
    border: Colors.successBorder,
    text: Colors.successText,
  },
  Rejected: {
    label: 'Ditolak',
    bg: Colors.errorBg,
    border: Colors.errorBorder,
    text: Colors.errorText,
  },
  Completed: {
    label: 'Selesai',
    bg: Colors.primarySoft,
    border: Colors.primary,
    text: Colors.primary,
  },
  Cancelled: {
    label: 'Dibatalkan',
    bg: Colors.background,
    border: Colors.hairline,
    text: Colors.inkMuted,
  },
};

export default function OrdersScreen({ navigation }: { navigation: any }) {
  const {
    currentUser,
    orders,
    updateOrderStatus,
    exchangeRequests,
    donationRequests,
    respondExchangeRequest,
    cancelExchangeRequest,
    completeExchangeRequest,
    respondDonationRequest,
    cancelDonationRequest,
    completeDonationRequest,
    openChatWithCounterparty,
    flash,
    setFlash,
  } = useStore();
  const { isWide } = useResponsive();

  const [activeTab, setActiveTab] = useState<MainTab>(() =>
    orders.length > 0 ? 'jual' : 'tukar'
  );
  const [direction, setDirection] = useState<DirectionFilter>('all');

  const activeUsername = currentUser?.username || '@ihsan.archive';

  const myExchanges = useMemo(() => {
    return exchangeRequests.filter((item) => {
      const involved = item.owner_id === activeUsername || item.requester_id === activeUsername;
      if (!involved) return false;
      if (direction === 'incoming') return item.owner_id === activeUsername;
      if (direction === 'outgoing') return item.requester_id === activeUsername;
      return true;
    });
  }, [exchangeRequests, activeUsername, direction]);

  const myDonations = useMemo(() => {
    return donationRequests.filter((item) => {
      const involved = item.owner_id === activeUsername || item.requester_id === activeUsername;
      if (!involved) return false;
      if (direction === 'incoming') return item.owner_id === activeUsername;
      if (direction === 'outgoing') return item.requester_id === activeUsername;
      return true;
    });
  }, [donationRequests, activeUsername, direction]);

  const pendingExchangeCount = useMemo(
    () =>
      exchangeRequests.filter(
        (r) => r.owner_id === activeUsername && r.status === 'Pending'
      ).length,
    [exchangeRequests, activeUsername]
  );

  const pendingDonationCount = useMemo(
    () =>
      donationRequests.filter(
        (r) => r.owner_id === activeUsername && r.status === 'Pending'
      ).length,
    [donationRequests, activeUsername]
  );

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const renderOrderCard = (order: OrderItem) => {
    const nextAction: { label: string; next: OrderItem['status'] } | null =
      order.status === 'Menunggu Pembayaran'
        ? { label: 'Konfirmasi Bayar', next: 'Diproses' }
        : order.status === 'Diproses'
        ? { label: 'Tandai Dikirim', next: 'Dikirim' }
        : order.status === 'Dikirim'
        ? { label: 'Selesaikan Pesanan', next: 'Selesai' }
        : null;

    return (
      <View key={order.id} style={styles.card}>
        <View style={styles.cardTopRow}>
          <Text style={styles.txId}>{order.id}</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>{order.status}</Text>
          </View>
        </View>

        <View style={styles.itemRow}>
          <Image source={{ uri: order.image }} style={styles.thumb} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {order.productTitle}
            </Text>
            <Text style={styles.itemMeta}>Penjual: {order.seller}</Text>
            <Text style={styles.itemMeta}>Metode: {order.paymentMethod}</Text>
            <Text style={styles.priceText}>Rp{order.total.toLocaleString('id-ID')}</Text>
          </View>
        </View>

        {nextAction && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => updateOrderStatus(order.id, nextAction.next)}
            >
              <Text style={styles.primaryActionText}>{nextAction.label}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderExchangeCard = (req: ExchangeRequest) => {
    const isOwner = req.owner_id === activeUsername;
    const meta = STATUS_META[req.status];
    const counterparty = isOwner ? req.requester_id : req.owner_id;

    return (
      <View key={req.id} style={styles.card}>
        <View style={styles.cardTopRow}>
          <View style={styles.roleRow}>
            <Text style={styles.txId}>{req.id}</Text>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>
                {isOwner ? 'Pengajuan Masuk' : 'Pengajuan Saya'}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.badgeBox,
              { backgroundColor: meta.bg, borderColor: meta.border },
            ]}
          >
            <Text style={[styles.badgeText, { color: meta.text }]}>{meta.label}</Text>
          </View>
        </View>

        <View style={styles.barterCompareBox}>
          <View style={styles.barterCol}>
            <Text style={styles.barterRoleLabel}>
              {isOwner ? 'Pakaian Anda' : 'Pakaian Diminta'}
            </Text>
            <Image
              source={{ uri: req.productImage }}
              style={styles.barterThumb}
              resizeMode="contain"
            />
            <Text style={styles.barterItemTitle} numberOfLines={2}>
              {req.productTitle}
            </Text>
            <Text style={styles.barterOwnerText}>{req.owner_id}</Text>
          </View>

          <View style={styles.swapIconCircle}>
            <Ionicons name="swap-horizontal" size={18} color={Colors.primary} />
          </View>

          <View style={styles.barterCol}>
            <Text style={styles.barterRoleLabel}>
              {isOwner ? 'Ditawarkan Pengaju' : 'Pakaian Anda'}
            </Text>
            <Image
              source={{ uri: req.offeredProductImage }}
              style={styles.barterThumb}
              resizeMode="contain"
            />
            <Text style={styles.barterItemTitle} numberOfLines={2}>
              {req.offeredProductTitle}
            </Text>
            <Text style={styles.barterOwnerText}>{req.requester_id}</Text>
          </View>
        </View>

        <View style={styles.infoPanel}>
          <Text style={styles.infoLine}>
            <Text style={styles.infoBold}>
              {isOwner ? 'Pengaju:' : 'Pemilik Tujuan:'}
            </Text>{' '}
            {isOwner ? `${req.requesterName} (${req.requester_id})` : req.owner_id}
          </Text>
          <Text style={styles.infoLine}>
            <Text style={styles.infoBold}>Lokasi Penyerahan:</Text> {req.productLocation}
          </Text>
          <Text style={styles.infoLine}>
            <Text style={styles.infoBold}>Pesan Penawaran:</Text> "{req.message}"
          </Text>
          <Text style={styles.timeText}>Diajukan pada {formatDate(req.created_at)}</Text>
        </View>

        {isOwner && req.status === 'Pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.rejectActionBtn}
              onPress={() => respondExchangeRequest(req.id, 'Rejected')}
            >
              <Ionicons name="close-circle-outline" size={16} color={Colors.errorText} />
              <Text style={styles.rejectActionText}>Tolak Pengajuan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => respondExchangeRequest(req.id, 'Accepted')}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color={Colors.surface} />
              <Text style={styles.primaryActionText}>Terima Pengajuan</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isOwner && req.status === 'Pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.outlineActionBtn}
              onPress={() => cancelExchangeRequest(req.id)}
            >
              <Text style={styles.outlineActionText}>Batalkan Pengajuan</Text>
            </TouchableOpacity>
          </View>
        )}

        {req.status === 'Accepted' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.chatActionBtn}
              onPress={() =>
                openChatWithCounterparty({
                  counterpartyUsername: counterparty,
                  productId: req.product_id,
                  productTitle: `${req.productTitle} ↔ ${req.offeredProductTitle}`,
                  productPrice: 0,
                  productTxType: 'Tukar',
                  productImage: req.productImage,
                  initialNote: `Halo ${counterparty}, pengajuan tukar ${req.id} telah diterima! Mari sepakati waktu dan titik temu di ${req.productLocation}.`,
                })
              }
            >
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
              <Text style={styles.chatActionText}>Chat Koordinasi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => completeExchangeRequest(req.id)}
            >
              <Ionicons name="checkmark-done-outline" size={16} color={Colors.surface} />
              <Text style={styles.primaryActionText}>Tandai Selesai</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineActionBtn}
              onPress={() => cancelExchangeRequest(req.id)}
            >
              <Text style={styles.outlineActionText}>Batal</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderDonationCard = (req: DonationRequest) => {
    const isOwner = req.owner_id === activeUsername;
    const meta = STATUS_META[req.status];
    const counterparty = isOwner ? req.requester_id : req.owner_id;

    return (
      <View key={req.id} style={styles.card}>
        <View style={styles.cardTopRow}>
          <View style={styles.roleRow}>
            <Text style={styles.txId}>{req.id}</Text>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>
                {isOwner ? 'Permintaan Masuk' : 'Pengajuan Saya'}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.badgeBox,
              { backgroundColor: meta.bg, borderColor: meta.border },
            ]}
          >
            <Text style={[styles.badgeText, { color: meta.text }]}>{meta.label}</Text>
          </View>
        </View>

        <View style={styles.itemRow}>
          <Image source={{ uri: req.productImage }} style={styles.thumb} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {req.productTitle}
            </Text>
            <Text style={styles.itemMeta}>Pemberi Donasi: {req.owner_id}</Text>
            <Text style={styles.itemMeta}>
              Penerima: {req.recipient_name} ({req.requester_id})
            </Text>
            <Text style={styles.priceText}>Gratis (Rp0 — Program Donasi)</Text>
          </View>
        </View>

        <View style={styles.infoPanel}>
          <Text style={styles.infoLine}>
            <Text style={styles.infoBold}>Lokasi Penyerahan:</Text> {req.productLocation}
          </Text>
          <Text style={styles.infoLine}>
            <Text style={styles.infoBold}>Pesan Penerima:</Text> "{req.message}"
          </Text>
          {Boolean(req.delivery_note) && (
            <Text style={styles.infoLine}>
              <Text style={styles.infoBold}>Catatan Penyerahan:</Text> {req.delivery_note}
            </Text>
          )}
          <Text style={styles.timeText}>Diajukan pada {formatDate(req.created_at)}</Text>
        </View>

        {isOwner && req.status === 'Pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.rejectActionBtn}
              onPress={() => respondDonationRequest(req.id, 'Rejected')}
            >
              <Ionicons name="close-circle-outline" size={16} color={Colors.errorText} />
              <Text style={styles.rejectActionText}>Tolak Permintaan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => respondDonationRequest(req.id, 'Accepted')}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color={Colors.surface} />
              <Text style={styles.primaryActionText}>Terima Permintaan</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isOwner && req.status === 'Pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.outlineActionBtn}
              onPress={() => cancelDonationRequest(req.id)}
            >
              <Text style={styles.outlineActionText}>Batalkan Permintaan</Text>
            </TouchableOpacity>
          </View>
        )}

        {req.status === 'Accepted' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.chatActionBtn}
              onPress={() =>
                openChatWithCounterparty({
                  counterpartyUsername: counterparty,
                  productId: req.product_id,
                  productTitle: req.productTitle,
                  productPrice: 0,
                  productTxType: 'Donasi',
                  productImage: req.productImage,
                  initialNote: `Halo ${counterparty}, permintaan donasi ${req.id} untuk "${req.productTitle}" telah disetujui. Mari atur penyerahan di ${req.productLocation}.`,
                })
              }
            >
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
              <Text style={styles.chatActionText}>Chat Penyerahan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => completeDonationRequest(req.id)}
            >
              <Ionicons name="checkmark-done-outline" size={16} color={Colors.surface} />
              <Text style={styles.primaryActionText}>Konfirmasi Selesai</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineActionBtn}
              onPress={() => cancelDonationRequest(req.id)}
            >
              <Text style={styles.outlineActionText}>Batal</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SmoothView style={styles.container}>
      <Container
        style={{
          flex: 1,
          minHeight: 0,
          paddingTop: Platform.OS === 'web' ? 0 : StatusBarInset,
        }}
      >
        {isWide && <WebNavbar navigation={navigation} activeRoute="Orders" />}

        <ScrollView
          style={
            Platform.OS === 'web'
              ? ({ flex: 1, minHeight: 0, overflowY: 'auto' } as any)
              : { flex: 1 }
          }
          contentContainerStyle={{
            padding: isWide ? 28 : 16,
            paddingTop: isWide ? 90 : 16,
            paddingBottom: isWide ? 44 : 104,
            maxWidth: isWide ? 980 : undefined,
            alignSelf: isWide ? 'center' : undefined,
            width: '100%',
          }}
          showsVerticalScrollIndicator={true}
        >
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
                  {
                    color:
                      flash.type === 'error' ? Colors.errorText : Colors.successText,
                  },
                ]}
              >
                {flash.text}
              </Text>
              <TouchableOpacity onPress={() => setFlash(null)}>
                <Ionicons name="close" size={16} color={Colors.ink} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.headerBlock}>
            <Text style={styles.pageTitle}>Pesanan & Pengajuan</Text>
            <Text style={styles.pageSub}>
              Kelola transaksi Jual Beli, persetujuan Tukar Pakaian (Barter), dan Donasi untuk akun{' '}
              {activeUsername}.
            </Text>
          </View>

          <View style={styles.mainTabsRow}>
            <TouchableOpacity
              style={[styles.mainTabBtn, activeTab === 'tukar' && styles.mainTabActive]}
              onPress={() => setActiveTab('tukar')}
            >
              <Text
                style={[
                  styles.mainTabText,
                  activeTab === 'tukar' && styles.mainTabTextActive,
                ]}
              >
                Tukar ({myExchanges.length})
              </Text>
              {pendingExchangeCount > 0 && (
                <View style={styles.notifPill}>
                  <Text style={styles.notifPillText}>{pendingExchangeCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.mainTabBtn, activeTab === 'donasi' && styles.mainTabActive]}
              onPress={() => setActiveTab('donasi')}
            >
              <Text
                style={[
                  styles.mainTabText,
                  activeTab === 'donasi' && styles.mainTabTextActive,
                ]}
              >
                Donasi ({myDonations.length})
              </Text>
              {pendingDonationCount > 0 && (
                <View style={styles.notifPill}>
                  <Text style={styles.notifPillText}>{pendingDonationCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.mainTabBtn, activeTab === 'jual' && styles.mainTabActive]}
              onPress={() => setActiveTab('jual')}
            >
              <Text
                style={[
                  styles.mainTabText,
                  activeTab === 'jual' && styles.mainTabTextActive,
                ]}
              >
                Jual Beli ({orders.length})
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab !== 'jual' && (
            <View style={styles.subFilterRow}>
              {(
                [
                  { key: 'all', label: 'Semua Riwayat' },
                  { key: 'incoming', label: 'Pengajuan Masuk (Pemilik)' },
                  { key: 'outgoing', label: 'Pengajuan Saya' },
                ] as const
              ).map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.subChip,
                    direction === opt.key && styles.subChipActive,
                  ]}
                  onPress={() => setDirection(opt.key)}
                >
                  <Text
                    style={[
                      styles.subChipText,
                      direction === opt.key && styles.subChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {activeTab === 'tukar' &&
            (myExchanges.length === 0 ? (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="swap-horizontal-outline" size={26} color={Colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>Belum ada transaksi Tukar Pakaian</Text>
                <Text style={styles.emptySub}>
                  Pilih pakaian bertanda "Tukar" di katalog untuk mengajukan barter dengan koleksi Anda.
                </Text>
                <TouchableOpacity
                  style={styles.emptyCtaBtn}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.emptyCtaText}>Jelajahi Katalog</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.listCol}>{myExchanges.map(renderExchangeCard)}</View>
            ))}

          {activeTab === 'donasi' &&
            (myDonations.length === 0 ? (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="heart-outline" size={26} color={Colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>Belum ada pengajuan Donasi</Text>
                <Text style={styles.emptySub}>
                  Temukan pakaian bertanda "Donasi" di katalog atau bagikan pakaian layak pakai Anda secara gratis.
                </Text>
                <TouchableOpacity
                  style={styles.emptyCtaBtn}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.emptyCtaText}>Jelajahi Katalog</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.listCol}>{myDonations.map(renderDonationCard)}</View>
            ))}

          {activeTab === 'jual' &&
            (orders.length === 0 ? (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="bag-outline" size={26} color={Colors.primary} />
                </View>
                <Text style={styles.emptyTitle}>Belum ada pesanan Jual Beli</Text>
                <Text style={styles.emptySub}>
                  Pesanan pakaian yang Anda beli dari katalog akan otomatis tercatat di sini.
                </Text>
                <TouchableOpacity
                  style={styles.emptyCtaBtn}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.emptyCtaText}>Mulai Belanja di Katalog</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.listCol}>{orders.map(renderOrderCard)}</View>
            ))}
        </ScrollView>
      </Container>
    </SmoothView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flashBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  flashSuccess: { backgroundColor: Colors.successBg, borderColor: Colors.successBorder },
  flashError: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  flashText: { fontSize: 13, fontWeight: '600', flex: 1, marginRight: 8 },
  headerBlock: { marginBottom: 14 },
  pageTitle: { fontFamily: Fonts.serif, fontSize: 23, fontWeight: '700', color: Colors.primary },
  pageSub: { fontSize: 12.5, color: Colors.inkMuted, marginTop: 3 },
  mainTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  mainTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  mainTabText: { fontSize: 12.5, fontWeight: '700', color: Colors.ink },
  mainTabTextActive: { color: Colors.surface },
  notifPill: {
    backgroundColor: Colors.errorText,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  notifPillText: { color: Colors.surface, fontSize: 10.5, fontWeight: '800' },
  subFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  subChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  subChipActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  subChipText: { fontSize: 12, fontWeight: '600', color: Colors.inkMuted },
  subChipTextActive: { color: Colors.primary, fontWeight: '700' },
  listCol: { gap: 14 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.hairline,
    gap: 12,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  txId: { fontSize: 12.5, fontWeight: '800', color: Colors.ink },
  roleTag: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  roleTagText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  statusPill: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusPillText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  badgeBox: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  itemRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: {
    width: 68,
    height: 76,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  itemTitle: { fontSize: 14.5, fontWeight: '700', color: Colors.ink },
  itemMeta: { fontSize: 12, color: Colors.inkMuted, marginTop: 2 },
  priceText: { fontSize: 13.5, fontWeight: '800', color: Colors.primary, marginTop: 4 },
  barterCompareBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.background,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  barterCol: { flex: 1, alignItems: 'center' },
  barterRoleLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.inkMuted,
    marginBottom: 6,
  },
  barterThumb: {
    width: 66,
    height: 72,
    borderRadius: 7,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    marginBottom: 6,
  },
  barterItemTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
  },
  barterOwnerText: { fontSize: 11, color: Colors.primary, fontWeight: '600', marginTop: 2 },
  swapIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoPanel: {
    backgroundColor: Colors.background,
    padding: 11,
    borderRadius: 8,
    gap: 4,
  },
  infoLine: { fontSize: 12.5, color: Colors.ink, lineHeight: 18 },
  infoBold: { fontWeight: '700', color: Colors.ink },
  timeText: { fontSize: 11, color: Colors.inkMuted, marginTop: 3 },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 4,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  primaryActionText: { color: Colors.surface, fontSize: 12.5, fontWeight: '700' },
  rejectActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
  },
  rejectActionText: { color: Colors.errorText, fontSize: 12.5, fontWeight: '700' },
  chatActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
  },
  chatActionText: { color: Colors.primary, fontSize: 12.5, fontWeight: '700' },
  outlineActionBtn: {
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  outlineActionText: { color: Colors.inkMuted, fontSize: 12, fontWeight: '600' },
  emptyBox: {
    backgroundColor: Colors.surface,
    padding: 36,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: { fontFamily: Fonts.serif, fontSize: 16, fontWeight: '700', color: Colors.ink },
  emptySub: { fontSize: 12.5, color: Colors.inkMuted, textAlign: 'center', lineHeight: 18, maxWidth: 420 },
  emptyCtaBtn: {
    marginTop: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
  },
  emptyCtaText: { color: Colors.surface, fontSize: 12.5, fontWeight: '700' },
});