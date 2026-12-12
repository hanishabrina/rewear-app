import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import { useResponsive } from '../hooks/useResponsive';
import GlassView from './GlassView';

let createPortal: any = null;
if (Platform.OS === 'web') {
  try {
    createPortal = require('react-dom').createPortal;
  } catch {
    createPortal = null;
  }
}

// Pengunci tunggal agar tidak pernah ada dua bottom navbar yang bertumpuk di document.body
let navbarInstanceCounter = 0;
let currentOwnerId: number | null = null;
const ownerListeners = new Set<(id: number | null) => void>();

function claimNavbarOwner(id: number) {
  if (currentOwnerId !== id) {
    currentOwnerId = id;
    ownerListeners.forEach((fn) => fn(id));
  }
}

function releaseNavbarOwner(id: number) {
  if (currentOwnerId === id) {
    currentOwnerId = null;
    ownerListeners.forEach((fn) => fn(null));
  }
}

interface WebNavbarProps {
  navigation: any;
  activeRoute?: string;
}

interface MobileTabConfig {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  isCenterAction?: boolean;
  badge?: number;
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
  const isFocused = useIsFocused();
  const [mounted, setMounted] = useState(false);
  const [instanceId] = useState(() => ++navbarInstanceCounter);
  const [ownerId, setOwnerId] = useState<number | null>(currentOwnerId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const listener = (id: number | null) => setOwnerId(id);
    ownerListeners.add(listener);

    if (isFocused) {
      claimNavbarOwner(instanceId);
    }

    return () => {
      ownerListeners.delete(listener);
      releaseNavbarOwner(instanceId);
    };
  }, [isFocused, instanceId]);

  const rawHandle =
    (currentUser as any)?.username ||
    (currentUser?.email ? currentUser.email.split('@')[0] : '');
  const userHandle = rawHandle ? `@${rawHandle}` : 'Profil';

  const navigateToTab = (routeName: string) => {
    if (routeName === activeRoute) return;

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

      const rootNav = navigation?.getParent?.() || navigation;
      const routeNames: string[] = rootNav?.getState?.()?.routeNames || [];
      if (routeNames.includes('Auth')) {
        rootNav.reset({ index: 0, routes: [{ name: 'Auth' }] });
      } else if (routeNames.includes('Login')) {
        rootNav.reset({ index: 0, routes: [{ name: 'Login' }] });
      } else if (routeNames.includes('Home')) {
        rootNav.navigate('Home');
      }
      return;
    }
    navigateToTab('Auth');
  };

  const desktopTabs = [
    { key: 'Home', label: 'Katalog' },
    { key: 'Explore', label: 'Cari & Filter' },
    { key: 'Sell', label: 'Unggah Pakaian' },
    { key: 'Profile', label: userHandle },
  ];

  const mobileBottomTabs: MobileTabConfig[] = [
    {
      key: 'Home',
      label: 'Katalog',
      icon: 'grid-outline',
      activeIcon: 'grid',
    },
    {
      key: 'Explore',
      label: 'Cari',
      icon: 'search-outline',
      activeIcon: 'search',
    },
    {
      key: 'Sell',
      label: 'Unggah',
      icon: 'add-circle-outline',
      activeIcon: 'add-circle',
      isCenterAction: true,
    },
    {
      key: 'Orders',
      label: 'Pesanan',
      icon: 'bag-outline',
      activeIcon: 'bag',
      badge: orders.length,
    },
    {
      key: 'Profile',
      label: 'Profil',
      icon: 'person-outline',
      activeIcon: 'person',
    },
  ];

  // TAMPILAN DESKTOP (FLOATING TOP NAVBAR)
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
            {desktopTabs.map((tab) => {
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

  const isOwner = isFocused && ownerId === instanceId;

  const bottomBarElement = isOwner ? (
    <View
      style={[
        styles.bottomNavBar,
        Platform.OS === 'web' &&
          ({
            position: 'fixed',
            zIndex: 9999,
            touchAction: 'manipulation',
            userSelect: 'none',
          } as any),
      ]}
    >
      {mobileBottomTabs.map((tab) => {
        const isActive = activeRoute === tab.key;

        if (tab.isCenterAction) {
          return (
            <Pressable
              key={tab.key}
              style={({ pressed }) => [
                styles.bottomNavItem,
                Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'manipulation' } as any),
                pressed && { opacity: 0.8, transform: [{ scale: 0.94 }] },
              ]}
              onPress={() => navigateToTab(tab.key)}
            >
              <View
                style={[
                  styles.centerUploadCircle,
                  isActive && styles.centerUploadCircleActive,
                ]}
              >
                <Ionicons name={isActive ? 'checkmark' : 'add'} size={22} color={Colors.surface} />
              </View>
              <Text
                style={[
                  styles.bottomNavLabel,
                  isActive && styles.bottomNavLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={tab.key}
            style={({ pressed }) => [
              styles.bottomNavItem,
              Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'manipulation' } as any),
              pressed && { opacity: 0.78, transform: [{ scale: 0.94 }] },
            ]}
            onPress={() => navigateToTab(tab.key)}
          >
            <View
              style={[
                styles.bottomTabPill,
                isActive && styles.bottomTabPillActive,
                Platform.OS === 'web' && ({ transition: 'background-color 0.15s ease' } as any),
              ]}
            >
              <View style={styles.bottomIconWrap}>
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={20}
                  color={isActive ? Colors.primary : Colors.inkMuted}
                />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <View style={styles.bottomTabBadge}>
                    <Text style={styles.bottomTabBadgeText}>{tab.badge}</Text>
                  </View>
                )}
              </View>

              <Text
                style={[
                  styles.bottomNavLabel,
                  isActive && styles.bottomNavLabelActive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>

              {isActive && <View style={styles.activeIndicatorBar} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  ) : null;

  return (
    <>
      <View
        style={[
          styles.mobileTopBar,
          { paddingTop: Platform.OS === 'web' ? 10 : StatusBarInset + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.mobileBrandWrap}
          activeOpacity={0.85}
          onPress={() => navigateToTab('Home')}
        >
          <Text style={styles.mobileBrand}>ReWear</Text>
          <Text style={styles.mobileSubBrand}>Preloved</Text>
        </TouchableOpacity>

        <View style={styles.mobileTopActions}>
          <TouchableOpacity
            style={styles.mobileTopBtn}
            activeOpacity={0.8}
            onPress={openChatInbox}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={17} color={Colors.primary} />
            <Text style={styles.mobileTopBtnText}>Chat</Text>
            {unreadChatCount > 0 && (
              <View style={styles.mobileBadge}>
                <Text style={styles.mobileBadgeText}>{unreadChatCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mobileAuthBtn}
            activeOpacity={0.8}
            onPress={handleAuthAction}
          >
            <Ionicons
              name={currentUser ? 'log-out-outline' : 'log-in-outline'}
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.mobileTopBtnText}>
              {currentUser ? 'Keluar' : 'Masuk'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {isOwner &&
        (Platform.OS === 'web' && mounted && createPortal && typeof document !== 'undefined'
          ? createPortal(bottomBarElement, document.body)
          : bottomBarElement)}
    </>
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

  // Mobile Slim Top Header
  mobileTopBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    paddingHorizontal: 16,
    paddingBottom: 10,
    zIndex: 40,
  },
  mobileBrandWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  mobileBrand: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileSubBrand: {
    fontSize: 11,
    color: Colors.inkMuted,
    fontWeight: '600',
  },
  mobileTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mobileTopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  mobileAuthBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(89, 22, 34, 0.18)',
  },
  mobileTopBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  mobileBadge: {
    backgroundColor: Colors.primary,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  mobileBadgeText: {
    color: Colors.surface,
    fontSize: 9.5,
    fontWeight: '700',
  },

  // Mobile Permanent Bottom Navigation Bar
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    paddingHorizontal: 6,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 16,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomTabPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 2,
    minWidth: 56,
  },
  bottomTabPillActive: {
    backgroundColor: Colors.primarySoft,
  },
  bottomIconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    height: 22,
  },
  centerUploadCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -14,
    marginBottom: 2,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  centerUploadCircleActive: {
    backgroundColor: '#3D0E16',
    borderWidth: 2,
    borderColor: Colors.primarySoft,
  },
  bottomNavLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.inkMuted,
  },
  bottomNavLabelActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  activeIndicatorBar: {
    width: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginTop: 2,
  },
  bottomTabBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: Colors.primary,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bottomTabBadgeText: {
    color: Colors.surface,
    fontSize: 9,
    fontWeight: '700',
  },
});