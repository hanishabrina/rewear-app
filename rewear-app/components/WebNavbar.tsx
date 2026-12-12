import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import GlassView from './GlassView';

interface WebNavbarProps {
  navigation: any;
  activeRoute?: string;
}

export default function WebNavbar({ navigation, activeRoute = 'Home' }: WebNavbarProps) {
  const {
    currentUser,
    logoutUser,
    orders,
    unreadChatCount,
    openChatInbox,
    startEditing,
  } = useStore();
  const { isWide } = useResponsive();

  const rawHandle =
    (currentUser as any)?.username ||
    (currentUser?.email ? currentUser.email.split('@')[0] : '');
  const userHandle = rawHandle ? `@${rawHandle}` : 'Profil';

  const navigateToTab = (routeName: string) => {
    if (routeName === 'Sell') {
      startEditing(null);
    }

    const state = navigation?.getState?.();
    const routeNames: string[] = state?.routeNames || [];
    if (routeNames.includes(routeName)) {
      navigation.navigate(routeName);
      return;
    }

    const parentNav = navigation?.getParent?.();
    const parentRoutes: string[] = parentNav?.getState?.()?.routeNames || [];
    if (parentRoutes.includes(routeName)) {
      parentNav.navigate(routeName);
      return;
    }

    navigation?.navigate?.(routeName);
  };

  const handleAuthAction = async () => {
    if (currentUser) {
      await logoutUser();
      return;
    }
    navigateToTab('Auth');
  };

  const navTabs = [
    {
      key: 'Home',
      label: 'Katalog',
      icon: 'grid-outline' as const,
      activeIcon: 'grid' as const,
    },
    {
      key: 'Explore',
      label: 'Cari & Filter',
      icon: 'search-outline' as const,
      activeIcon: 'search' as const,
    },
    {
      key: 'Sell',
      label: 'Unggah Pakaian',
      mobileLabel: 'Unggah',
      icon: 'add-circle-outline' as const,
      activeIcon: 'add-circle' as const,
    },
    {
      key: 'Profile',
      label: userHandle,
      mobileLabel: userHandle,
      icon: 'person-outline' as const,
      activeIcon: 'person' as const,
    },
  ];

  // TAMPILAN DESKTOP
  if (isWide) {
    return (
      <View style={styles.desktopFloatingWrap}>
        <GlassView variant="white" intensity={85} style={styles.desktopBar}>
          <TouchableOpacity
            style={styles.brandRow}
            activeOpacity={0.85}
            onPress={() => navigateToTab('Home')}
          >
            <Text style={styles.brandTitle}>ReWear</Text>
            <Text style={styles.brandTagline}>Preloved Fashion</Text>
          </TouchableOpacity>

          <View style={styles.desktopMenuRow}>
            {navTabs.map((tab) => {
              const isActive = activeRoute === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.desktopMenuBtn, isActive && styles.desktopMenuBtnActive]}
                  activeOpacity={0.8}
                  onPress={() => navigateToTab(tab.key)}
                >
                  <Text
                    style={[
                      styles.desktopMenuText,
                      isActive && styles.desktopMenuTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.desktopActionsRow}>
            <TouchableOpacity
              style={styles.actionPillBtn}
              activeOpacity={0.82}
              onPress={openChatInbox}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
              <Text style={styles.actionPillText}>Chat</Text>
              {unreadChatCount > 0 && (
                <View style={styles.inlineBadge}>
                  <Text style={styles.inlineBadgeText}>{unreadChatCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionPillBtn,
                activeRoute === 'Orders' && styles.actionPillBtnActive,
              ]}
              activeOpacity={0.82}
              onPress={() => navigateToTab('Orders')}
            >
              <Ionicons name="bag-outline" size={16} color={Colors.primary} />
              <Text style={styles.actionPillText}>Pesanan ({orders.length})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.authOutlineBtn}
              activeOpacity={0.82}
              onPress={handleAuthAction}
            >
              <Ionicons
                name={currentUser ? 'log-out-outline' : 'log-in-outline'}
                size={16}
                color={Colors.primary}
              />
              <Text style={styles.authOutlineText}>
                {currentUser ? 'Keluar' : 'Masuk'}
              </Text>
            </TouchableOpacity>
          </View>
        </GlassView>
      </View>
    );
  }

  // TAMPILAN HP (PERMANEN DI SEMUA HALAMAN)
  return (
    <View
      style={[
        styles.mobileWrapper,
        { paddingTop: Platform.OS === 'web' ? 8 : StatusBarInset + 6 },
      ]}
    >
      {/* Baris 1: Brand + Chat + Pesanan + Keluar */}
      <View style={styles.mobileTopRow}>
        <TouchableOpacity
          style={styles.mobileBrandWrap}
          activeOpacity={0.85}
          onPress={() => navigateToTab('Home')}
        >
          <Text style={styles.mobileBrand}>ReWear</Text>
          <Text style={styles.mobileSubBrand}>Preloved</Text>
        </TouchableOpacity>

        <View style={styles.mobileQuickActions}>
          <TouchableOpacity
            style={styles.mobileIconChip}
            activeOpacity={0.8}
            onPress={openChatInbox}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
            <Text style={styles.mobileChipLabel}>Chat</Text>
            {unreadChatCount > 0 && (
              <View style={styles.mobileBadge}>
                <Text style={styles.mobileBadgeText}>{unreadChatCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.mobileIconChip,
              activeRoute === 'Orders' && styles.mobileIconChipActive,
            ]}
            activeOpacity={0.8}
            onPress={() => navigateToTab('Orders')}
          >
            <Ionicons name="bag-outline" size={16} color={Colors.primary} />
            <Text style={styles.mobileChipLabel}>({orders.length})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mobileLogoutChip}
            activeOpacity={0.8}
            onPress={handleAuthAction}
          >
            <Ionicons
              name={currentUser ? 'log-out-outline' : 'log-in-outline'}
              size={15}
              color={Colors.primary}
            />
            <Text style={styles.mobileChipLabel}>
              {currentUser ? 'Keluar' : 'Masuk'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Baris 2: Tab Perpindahan Permanen (Katalog, Cari & Filter, Unggah, @username) */}
      <View style={styles.mobileTabBar}>
        {navTabs.map((tab) => {
          const isActive = activeRoute === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.mobileTabItem, isActive && styles.mobileTabItemActive]}
              activeOpacity={0.82}
              onPress={() => navigateToTab(tab.key)}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={15}
                color={isActive ? Colors.primary : Colors.inkMuted}
              />
              <Text
                style={[
                  styles.mobileTabText,
                  isActive && styles.mobileTabTextActive,
                ]}
                numberOfLines={1}
              >
                {tab.mobileLabel || tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Desktop Styles
  desktopFloatingWrap: {
    position: 'absolute',
    top: 14,
    left: 24,
    right: 24,
    zIndex: 50,
    alignItems: 'center',
  },
  desktopBar: {
    width: '100%',
    maxWidth: 1180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 5,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  brandTitle: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  brandTagline: {
    fontSize: 11.5,
    color: Colors.inkMuted,
    fontWeight: '500',
  },
  desktopMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  desktopMenuBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  desktopMenuBtnActive: {
    backgroundColor: Colors.primarySoft,
  },
  desktopMenuText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.inkMuted,
  },
  desktopMenuTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  desktopActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  actionPillBtnActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  actionPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.ink,
  },
  inlineBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
  },
  inlineBadgeText: {
    color: Colors.surface,
    fontSize: 10,
    fontWeight: '700',
  },
  authOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.2)',
  },
  authOutlineText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },

  // Mobile Permanent Navbar Styles
  mobileWrapper: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    paddingHorizontal: 12,
    paddingBottom: 8,
    zIndex: 50,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  mobileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  mobileBrandWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  mobileBrand: {
    fontFamily: Fonts.serif,
    fontSize: 21,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileSubBrand: {
    fontSize: 10.5,
    color: Colors.inkMuted,
    fontWeight: '600',
  },
  mobileQuickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mobileIconChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  mobileIconChipActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  mobileLogoutChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.18)',
  },
  mobileChipLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileBadge: {
    backgroundColor: Colors.primary,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  mobileBadgeText: {
    color: Colors.surface,
    fontSize: 9,
    fontWeight: '700',
  },
  mobileTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.background,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  mobileTabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 9,
  },
  mobileTabItemActive: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.18)',
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  mobileTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.inkMuted,
  },
  mobileTabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
});