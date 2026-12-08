import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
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
import GlassView from './GlassView';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';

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
  productTxType: 'Jual' | 'Tukar' | 'Donasi';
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

const QUICK_PROMPTS = [
  'Halo kak, apakah pakaian ini masih tersedia?',
  'Boleh minta detail ukuran LD & panjangnya?',
  'Bisa nego tipis kak?',
  'Tertarik tukar koleksi, apakah bisa?',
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
  const { isWide } = useResponsive();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ScrollView | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || (isWide ? threads[0] : undefined);

  useEffect(() => {
    if (visible && activeThread) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 120);
    }
  }, [visible, activeThread?.id, activeThread?.messages.length, typingThreadId]);

  if (!visible) return null;

  const handleSend = (customText?: string) => {
    const content = (customText ?? draft).trim();
    if (!content || !activeThread) return;
    onSendMessage(activeThread.id, content);
    if (!customText) setDraft('');
  };

  const renderThreadList = () => (
    <View style={[styles.listPane, isWide && styles.webListPane]}>
      <View style={styles.paneHeader}>
        <View>
          <Text style={styles.paneTitle}>Pesan Penjual</Text>
          <Text style={styles.paneSub}>{threads.length} percakapan aktif</Text>
        </View>
        {!isWide && (
          <TouchableOpacity style={styles.closeIconBtn} onPress={onClose}>
            <Ionicons name="close" size={20} color={Colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12, gap: 8 }}>
        {threads.map((item) => {
          const isSelected = activeThread?.id === item.id;
          const lastMsg = item.messages[item.messages.length - 1];
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.threadCard, isSelected && styles.threadCardActive]}
              onPress={() => onSelectThread(item.id)}
            >
              <View style={styles.sellerAvatar}>
                <Text style={styles.sellerAvatarText}>
                  {item.seller.replace('@', '')[0]?.toUpperCase() || 'P'}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.threadTopRow}>
                  <Text style={styles.threadSeller} numberOfLines={1}>{item.seller}</Text>
                  <Text style={styles.threadTime}>{lastMsg?.time || 'Baru'}</Text>
                </View>
                <Text style={styles.threadProduct} numberOfLines={1}>{item.productTitle}</Text>
                <Text style={styles.threadPreview} numberOfLines={1}>
                  {lastMsg ? lastMsg.text : 'Mulai percakapan dengan penjual...'}
                </Text>
              </View>

              {item.unread && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderConversation = () => {
    if (!activeThread) {
      return (
        <View style={[styles.chatPane, styles.emptyConversation]}>
          <Ionicons name="chatbubbles-outline" size={38} color={Colors.inkMuted} />
          <Text style={styles.emptyChatText}>Pilih percakapan untuk mulai chat dengan penjual</Text>
        </View>
      );
    }

    const isSellerTyping = typingThreadId === activeThread.id;

    return (
      <View style={styles.chatPane}>
        {/* Chat Top Header */}
        <View style={styles.chatHeader}>
          {!isWide && (
            <TouchableOpacity style={styles.backBtn} onPress={onBackToList}>
              <Ionicons name="arrow-back" size={18} color={Colors.primary} />
            </TouchableOpacity>
          )}

          <View style={styles.sellerAvatarSmall}>
            <Text style={styles.sellerAvatarTextSmall}>
              {activeThread.seller.replace('@', '')[0]?.toUpperCase() || 'P'}
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.chatSellerName}>{activeThread.seller}</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>
                {isSellerTyping ? 'Sedang mengetik...' : 'Online · Biasanya membalas cepat'}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.closeIconBtn} onPress={onClose}>
            <Ionicons name="close" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Pinned Product Context Card */}
        <View style={styles.productContextBar}>
          <Image source={{ uri: activeThread.productImage }} style={styles.contextImg} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.contextLabel}>MENDISKUSIKAN PAKAIAN</Text>
            <Text style={styles.contextTitle} numberOfLines={1}>{activeThread.productTitle}</Text>
            <Text style={styles.contextPrice}>
              {activeThread.productTxType === 'Jual'
                ? `Rp${activeThread.productPrice.toLocaleString('id-ID')}`
                : activeThread.productTxType === 'Donasi'
                ? 'Gratis (Donasi)'
                : 'Barter (Tukar)'}
            </Text>
          </View>
        </View>

        {/* Messages Area */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1, backgroundColor: Colors.background }}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          showsVerticalScrollIndicator={true}
        >
          {activeThread.messages.map((msg) => {
            const isBuyer = msg.sender === 'buyer';
            return (
              <View
                key={msg.id}
                style={[styles.bubbleRow, isBuyer ? styles.bubbleRowRight : styles.bubbleRowLeft]}
              >
                <View style={[styles.bubble, isBuyer ? styles.buyerBubble : styles.sellerBubble]}>
                  <Text style={[styles.bubbleText, isBuyer && { color: Colors.surface }]}>{msg.text}</Text>
                  <Text style={[styles.bubbleTime, isBuyer && { color: 'rgba(255,255,255,0.75)' }]}>
                    {msg.time}
                  </Text>
                </View>
              </View>
            );
          })}

          {isSellerTyping && (
            <View style={[styles.bubbleRow, styles.bubbleRowLeft]}>
              <View style={[styles.bubble, styles.sellerBubble]}>
                <Text style={styles.typingIndicator}>{activeThread.seller} sedang mengetik...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick Question Chips */}
        <View style={styles.quickStrip}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 7 }}>
            {QUICK_PROMPTS.map((q) => (
              <TouchableOpacity key={q} style={styles.quickChip} onPress={() => handleSend(q)}>
                <Text style={styles.quickChipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Message Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder={`Tulis pesan ke ${activeThread.seller}...`}
            placeholderTextColor={Colors.inkMuted}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !draft.trim() && { opacity: 0.45 }]}
            onPress={() => handleSend()}
            disabled={!draft.trim()}
          >
            <Ionicons name="send" size={16} color={Colors.surface} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView style={[styles.safeWrap, !isWide && { paddingTop: Platform.OS === 'android' ? StatusBarInset : 0 }]}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <GlassView
              variant="white"
              intensity={90}
              style={[styles.modalContainer, isWide ? styles.webModalSize : styles.mobileModalSize]}
            >
              {isWide ? (
                <View style={styles.splitBody}>
                  {renderThreadList()}
                  {renderConversation()}
                </View>
              ) : activeThreadId ? (
                renderConversation()
              ) : (
                renderThreadList()
              )}
            </GlassView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 23, 24, 0.42)',
  },
  safeWrap: {
    flex: 1,
  },
  modalContainer: {
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  webModalSize: {
    width: '92%',
    maxWidth: 960,
    height: '82%',
    maxHeight: 660,
    borderRadius: 18,
  },
  mobileModalSize: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    borderWidth: 0,
  },
  splitBody: {
    flex: 1,
    flexDirection: 'row',
  },
  listPane: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  webListPane: {
    flex: 0.42,
    borderRightWidth: 1,
    borderRightColor: Colors.hairline,
  },
  paneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    backgroundColor: Colors.surface,
  },
  paneTitle: { fontFamily: Fonts.serif, fontSize: 19, fontWeight: '700', color: Colors.primary },
  paneSub: { fontSize: 11.5, color: Colors.inkMuted, marginTop: 1 },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 11,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  threadCardActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  sellerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerAvatarText: { fontFamily: Fonts.serif, fontSize: 17, fontWeight: '700', color: Colors.surface },
  threadTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  threadSeller: { fontSize: 13, fontWeight: '700', color: Colors.ink },
  threadTime: { fontSize: 10.5, color: Colors.inkMuted },
  threadProduct: { fontSize: 11, fontWeight: '600', color: Colors.primary, marginTop: 1 },
  threadPreview: { fontSize: 11.5, color: Colors.inkMuted, marginTop: 2 },
  unreadDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.primary },
  chatPane: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  emptyConversation: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },
  emptyChatText: { fontSize: 13.5, color: Colors.inkMuted, textAlign: 'center' },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerAvatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerAvatarTextSmall: { fontFamily: Fonts.serif, fontSize: 15, fontWeight: '700', color: Colors.surface },
  chatSellerName: { fontSize: 14, fontWeight: '700', color: Colors.ink },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2E7D4F' },
  onlineText: { fontSize: 11, color: Colors.inkMuted },
  closeIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productContextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: Colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  contextImg: {
    width: 40,
    height: 44,
    borderRadius: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  contextLabel: { fontSize: 9.5, letterSpacing: 1, fontWeight: '700', color: Colors.inkMuted },
  contextTitle: { fontSize: 12.5, fontWeight: '700', color: Colors.ink },
  contextPrice: { fontSize: 12, fontWeight: '800', color: Colors.primary },
  bubbleRow: { flexDirection: 'row', width: '100%' },
  bubbleRowRight: { justifyContent: 'flex-end' },
  bubbleRowLeft: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 13,
  },
  buyerBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  sellerBubble: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 13.5, color: Colors.ink, lineHeight: 19 },
  bubbleTime: { fontSize: 10, color: Colors.inkMuted, alignSelf: 'flex-end', marginTop: 4 },
  typingIndicator: { fontSize: 12, fontStyle: 'italic', color: Colors.inkMuted },
  quickStrip: {
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  quickChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  quickChipText: { fontSize: 11.5, fontWeight: '600', color: Colors.primary },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    fontSize: 13.5,
    color: Colors.ink,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
