import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassView from './GlassView';
import { Colors, Fonts } from '../constants/theme';
import { useStore } from '../context/StoreContext';

interface WebNavbarProps {
  navigation: any;
  activeRoute?: 'Home' | 'Explore' | 'Sell' | 'Profile' | 'Orders';
}

export default function WebNavbar({ navigation, activeRoute }: WebNavbarProps) {
  const { orders, pendingIncomingCount, startEditing, currentUser, logoutUser, unreadChatCount, openChatInbox } = useStore();

  const goHome = () => {
    navigation.navigate('MainTabs', { screen: 'Home', params: { screen: 'HomeList' } });
  };

  const goTab = (screen: 'Explore' | 'Sell' | 'Profile') => {
    if (screen === 'Sell') startEditing(null);
    navigation.navigate('MainTabs', { screen });
  };

  const handleLogout = async () => {
    await logoutUser();
    navigation.replace('Welcome');
  };

  return (
    <View style={styles.floatingOuter} pointerEvents="box-none">
      <GlassView variant="white" style={styles.pillBar}>
        <TouchableOpacity style={styles.brandBox} onPress={goHome}>
          <Text style={styles.brandTitle}>ReWear</Text>
          <Text style={styles.brandSub}>Preloved Fashion</Text>
        </TouchableOpacity>

        <View style={styles.navLinks}>
          <TouchableOpacity
            style={[styles.navItem, activeRoute === 'Home' && styles.navItemActive]}
            onPress={goHome}
          >
            <Text style={[styles.navText, activeRoute === 'Home' && styles.navTextActive]}>Katalog</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, activeRoute === 'Explore' && styles.navItemActive]}
            onPress={() => goTab('Explore')}
          >
            <Text style={[styles.navText, activeRoute === 'Explore' && styles.navTextActive]}>Cari & Filter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, activeRoute === 'Sell' && styles.navItemActive]}
            onPress={() => goTab('Sell')}
          >
            <Text style={[styles.navText, activeRoute === 'Sell' && styles.navTextActive]}>Unggah Pakaian</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, activeRoute === 'Profile' && styles.navItemActive]}
            onPress={() => goTab('Profile')}
          >
            <Text style={[styles.navText, activeRoute === 'Profile' && styles.navTextActive]}>
              {currentUser ? currentUser.username : 'Etalase Saya'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity style={styles.chatBtn} onPress={openChatInbox}>
            <Ionicons name="chatbubble-ellipses-outline" size={15} color={Colors.primary} />
            <Text style={styles.orderBtnText}>Chat</Text>
            {unreadChatCount > 0 && (
              <View style={styles.unreadPill}>
                <Text style={styles.unreadPillText}>{unreadChatCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.orderBtn, activeRoute === 'Orders' && styles.orderBtnActive]}
            onPress={() => navigation.navigate('Orders')}
          >
            <Ionicons
              name="bag-outline"
              size={15}
              color={activeRoute === 'Orders' ? Colors.surface : Colors.primary}
            />
            <Text style={[styles.orderBtnText, activeRoute === 'Orders' && { color: Colors.surface }]}>
              Pesanan ({(orders.length + pendingIncomingCount)})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={15} color={Colors.errorText} />
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingOuter: {
    position: 'absolute',
    top: 12,
    left: 24,
    right: 24,
    alignItems: 'center',
    zIndex: 50,
  },
  pillBar: {
    width: '100%',
    maxWidth: 1200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    height: 60,
    borderRadius: 16,
  },
  brandBox: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  brandTitle: { fontFamily: Fonts.serif, fontSize: 24, fontWeight: '700', color: Colors.primary },
  brandSub: { fontSize: 12, color: Colors.inkMuted, fontWeight: '500' },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  navItem: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  navItemActive: { backgroundColor: 'rgba(89, 22, 34, 0.11)' },
  navText: { fontSize: 13.5, fontWeight: '600', color: Colors.inkMuted },
  navTextActive: { color: Colors.primary, fontWeight: '700' },
  rightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  unreadPill: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  unreadPillText: { color: Colors.surface, fontSize: 10, fontWeight: '700' },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  orderBtnActive: { backgroundColor: Colors.primary },
  orderBtnText: { fontSize: 12.5, fontWeight: '700', color: Colors.primary },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  logoutText: { fontSize: 12.5, fontWeight: '700', color: Colors.errorText },
});

