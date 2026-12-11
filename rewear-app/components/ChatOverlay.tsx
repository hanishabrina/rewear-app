import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { TransactionType } from '../types/rewear';

export interface ChatMessageItem {
  id: string;
  sender: 'buyer' | 'seller';
  text: string;
  time: string;
}

export interface ChatThreadItem {
  id: string;
  seller: string;
  productId: number;
  productTitle: string;
  productPrice: number;
  productTxType: TransactionType;
  productImage: string;
  unread: boolean;
  messages: ChatMessageItem[];
}

interface ChatOverlayProps {
  visible: boolean;
  threads: ChatThreadItem[];
  activeThreadId: string | null;
  typingThreadId: string | null;
  onSelectThread: (id: string) => void;
  onBackToList: () => void;
  onClose: () => void;
  onSendMessage: (threadId: string, text: string) => void;
}

const QUICK_REPLIES = [
  'Halo kak, item ini masih ada?',
  'Bisa nego tipis kak?',
  'Lokasi COD / kirim di mana ya?',
];

export default function ChatOverlay({
  visible,
  threads,
  activeThreadId,
  typingThreadId,
  onSelectThread,
  onBackToList,
  onClose,
  onSendMessage,
}: ChatOverlayProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const [draft, setDraft] = useState('');
  const messagesScrollRef = useRef<any>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const isTyping = Boolean(activeThread && typingThreadId === activeThread.id);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  useEffect(() => {
    if (!activeThread) return;
    const timer = setTimeout(() => {
      messagesScrollRef.current?.scrollToEnd?.({ animated: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [activeThread?.id, activeThread?.messages.length, isTyping]);

  const handleSend = () => {
    const clean = draft.trim();
    if (!clean || !activeThread) return;
    onSendMessage(activeThread.id, clean);
    setDraft('');
  };

  const formatProductPrice = (thread: ChatThreadItem) => {
    if (thread.productTxType === 'Donasi') return 'Gratis (Donasi)';
    if (thread.productTxType === 'Tukar') return 'Barter / Tukar';
    return `Rp${thread.productPrice.toLocaleString('id-ID')}`;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isWide && styles.backdropMobile]}>
        {/* Area luar dialog untuk menutup chat saat diklik */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.dialogCard, !isWide && styles.dialogCardMobile]}
        >
          {/* Header Atas dengan Tombol Kembali & Tombol Keluar (X) */}
          <View
            style={[
              styles.header,
              !isWide && {
                paddingTop: (Platform.OS === 'web' ? 14 : StatusBarInset + 10),
              },
            ]}
          >
            <View style={styles.headerLeft}>
              {activeThread ? (
                <TouchableOpacity
                  style={styles.iconActionBtn}
                  onPress={onBackToList}
                  activeOpacity={0.8}
                  accessibilityLabel="Kembali ke daftar chat"
                >
                  <Ionicons name="arrow-back" size={18} color={Colors.primary} />
                </TouchableOpacity>
              ) : (
                <View style={styles.headerBadgeIcon}>
                  <Ionicons name="chatbubbles-outline" size={18} color={Colors.primary} />
                </View>
              )}

              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {activeThread ? activeThread.seller : 'Pesan & Negosiasi'}
                </Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  {activeThread
                    ? activeThread.productTitle
                    : `${threads.length} percakapan aktif`}
                </Text>
              </View>
            </View>

            {/* Tombol Keluar / Tutup Chat */}
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.8}
              accessibilityLabel="Tutup chat"
            >
              <Ionicons name="close" size={18} color={Colors.primary} />
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>

          {/* Isi Utama: Daftar Chat atau Ruang Obrolan */}
          {!activeThread ? (
            <ScrollView
              style={styles.listScroll}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={true}
            >
              {threads.length === 0 ? (
                <View style={styles.emptyBox}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={30}
                      color={Colors.primary}
                    />
                  </View>
                  <Text style={styles.emptyTitle}>Belum ada obrolan</Text>
                  <Text style={styles.emptyDesc}>
                    Buka salah satu pakaian di katalog lalu tekan tombol{' '}
                    <Text style={{ fontWeight: '700', color: Colors.ink }}>Chat Penjual</Text>{' '}
                    untuk mulai bertanya, nego harga, atau atur tukar/donasi.
                  </Text>
                  <TouchableOpacity
                    style={styles.emptyCloseCta}
                    onPress={onClose}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.emptyCloseCtaText}>Kembali ke Katalog</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                threads.map((thread) => {
                  const lastMsg = thread.messages[thread.messages.length - 1];
                  return (
                    <TouchableOpacity
                      key={thread.id}
                      style={[
                        styles.threadCard,
                        thread.unread && styles.threadCardUnread,
                      ]}
                      activeOpacity={0.85}
                      onPress={() => onSelectThread(thread.id)}
                    >
                      <Image
                        source={{ uri: thread.productImage }}
                        style={styles.threadThumb}
                        resizeMode="contain"
                      />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={styles.threadTopRow}>
                          <Text style={styles.threadSeller} numberOfLines={1}>
                            {thread.seller}
                          </Text>
                          {lastMsg && (
                            <Text style={styles.threadTime}>{lastMsg.time}</Text>
                          )}
                        </View>

                        <Text style={styles.threadProduct} numberOfLines={1}>
                          {thread.productTitle} · {formatProductPrice(thread)}
                        </Text>

                        <Text
                          style={[
                            styles.threadLastMsg,
                            thread.unread && styles.threadLastMsgUnread,
                          ]}
                          numberOfLines={1}
                        >
                          {lastMsg ? lastMsg.text : 'Mulai percakapan...'}
                        </Text>
                      </View>

                      {thread.unread && <View style={styles.unreadDot} />}
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={Colors.inkMuted}
                      />
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          ) : (
            <View style={{ flex: 1, minHeight: 0 }}>
              {/* Kartu Mini Info Pakaian */}
              <View style={styles.productStrip}>
                <Image
                  source={{ uri: activeThread.productImage }}
                  style={styles.stripThumb}
                  resizeMode="contain"
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.stripTitle} numberOfLines={1}>
                    {activeThread.productTitle}
                  </Text>
                  <Text style={styles.stripPrice}>
                    {formatProductPrice(activeThread)}
                  </Text>
                </View>
                <View style={styles.stripBadge}>
                  <Text style={styles.stripBadgeText}>
                    {activeThread.productTxType}
                  </Text>
                </View>
              </View>

              {/* Daftar Pesan */}
              <ScrollView
                ref={messagesScrollRef}
                style={styles.messagesScroll}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={true}
              >
                {activeThread.messages.map((msg) => {
                  const isMine = msg.sender === 'buyer';
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.bubbleRow,
                        isMine ? styles.bubbleRowMine : styles.bubbleRowSeller,
                      ]}
                    >
                      <View
                        style={[
                          styles.bubble,
                          isMine ? styles.bubbleMine : styles.bubbleSeller,
                        ]}
                      >
                        <Text
                          style={[
                            styles.bubbleText,
                            isMine
                              ? styles.bubbleTextMine
                              : styles.bubbleTextSeller,
                          ]}
                        >
                          {msg.text}
                        </Text>
                        <Text
                          style={[
                            styles.bubbleTime,
                            isMine
                              ? styles.bubbleTimeMine
                              : styles.bubbleTimeSeller,
                          ]}
                        >
                          {msg.time}
                        </Text>
                      </View>
                    </View>
                  );
                })}

                {isTyping && (
                  <View style={[styles.bubbleRow, styles.bubbleRowSeller]}>
                    <View style={[styles.bubble, styles.bubbleSeller]}>
                      <Text style={styles.typingText}>
                        {activeThread.seller} sedang mengetik...
                      </Text>
                    </View>
                  </View>
                )}
              </ScrollView>

              {/* Pertanyaan Cepat */}
              <View style={styles.quickRow}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6, paddingHorizontal: 14 }}
                >
                  {QUICK_REPLIES.map((qr) => (
                    <TouchableOpacity
                      key={qr}
                      style={styles.quickChip}
                      onPress={() => onSendMessage(activeThread.id, qr)}
                    >
                      <Text style={styles.quickChipText}>{qr}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Input Pesan */}
              <View style={styles.composerRow}>
                <TextInput
                  style={styles.composerInput}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Tulis pesan untuk pemilik pakaian..."
                  placeholderTextColor={Colors.inkMuted}
                  returnKeyType="send"
                  onSubmitEditing={handleSend}
                />
                <TouchableOpacity
                  style={[
                    styles.sendBtn,
                    !draft.trim() && { opacity: 0.45 },
                  ]}
                  disabled={!draft.trim()}
                  onPress={handleSend}
                >
                  <Ionicons name="send" size={16} color={Colors.surface} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 12, 16, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdropMobile: {
    padding: 0,
    justifyContent: 'flex-end',
  },
  dialogCard: {
    width: '100%',
    maxWidth: 520,
    height: 600,
    maxHeight: '88%',
    backgroundColor: Colors.background,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.hairline,
    overflow: 'hidden',
    shadowColor: '#1E090D',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 12,
  },
  dialogCardMobile: {
    maxWidth: '100%',
    height: '100%',
    maxHeight: '100%',
    borderRadius: 0,
    borderWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerBadgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.serif,
    fontSize: 16.5,
    fontWeight: '700',
    color: Colors.ink,
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: Colors.inkMuted,
    marginTop: 1,
  },
  closeBtn: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.2)',
  },
  closeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },

  // Inbox List
  listScroll: { flex: 1 },
  listContent: { padding: 16, gap: 10, flexGrow: 1 },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: Fonts.serif,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.ink,
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: Colors.inkMuted,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 340,
  },
  emptyCloseCta: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
  },
  emptyCloseCtaText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  threadCardUnread: {
    borderColor: Colors.primary,
    backgroundColor: '#FFF8F6',
  },
  threadThumb: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: '#FAF7F5',
  },
  threadTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  threadSeller: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.ink,
    flex: 1,
  },
  threadTime: {
    fontSize: 11,
    color: Colors.inkMuted,
  },
  threadProduct: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 2,
  },
  threadLastMsg: {
    fontSize: 12,
    color: Colors.inkMuted,
    marginTop: 3,
  },
  threadLastMsgUnread: {
    color: Colors.ink,
    fontWeight: '700',
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },

  // Active Chat Thread
  productStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFDFB',
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  stripThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FAF7F5',
  },
  stripTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.ink,
  },
  stripPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 1,
  },
  stripBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Colors.primarySoft,
  },
  stripBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  messagesScroll: { flex: 1 },
  messagesContent: { padding: 14, gap: 10 },
  bubbleRow: {
    flexDirection: 'row',
    width: '100%',
  },
  bubbleRowMine: {
    justifyContent: 'flex-end',
  },
  bubbleRowSeller: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 15,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleSeller: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 19,
  },
  bubbleTextMine: {
    color: Colors.surface,
  },
  bubbleTextSeller: {
    color: Colors.ink,
  },
  bubbleTime: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  bubbleTimeMine: {
    color: 'rgba(255,255,255,0.75)',
  },
  bubbleTimeSeller: {
    color: Colors.inkMuted,
  },
  typingText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: Colors.inkMuted,
  },
  quickRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    backgroundColor: Colors.background,
  },
  quickChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.primary,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  composerInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 9,
    fontSize: 13,
    color: Colors.ink,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});