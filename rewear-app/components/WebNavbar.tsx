import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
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

const AnimatedMobileTabItem: React.FC<{
  tab: MobileTabConfig;
  isActive: boolean;
  onPress: () => void;
}> = ({ tab, isActive, onPress }) => {
  const pressScale = useRef(new Animated.Value(1)).current;
  const activeAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(activeAnim, {
      toValue: isActive ? 1 : 0,
      friction: 7,
      tension: 140,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [isActive]);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.9,
      friction: 7,
      tension: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 6,
      tension: 160,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const iconLift = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -2],
  });

  const iconScale = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const indicatorScale = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.01, 1],
  });

  if (tab.isCenterAction) {
    return (
      <Pressable
        style={styles.bottomNavItem}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={{
            alignItems: 'center',
            transform: [{ scale: pressScale }],
          }}
        >
          <Animated.View
            style={[
              styles.centerUploadCircle,
              isActive && styles.centerUploadCircleActive,
              { transform: [{ scale: iconScale }] },
            ]}
          >
            <Ionicons name={isActive ? 'checkmark' : 'add'} size={22} color={Colors.surface} />
          </Animated.View>
          <Text
            style={[
              styles.bottomNavLabel,
              isActive && styles.bottomNavLabelActive,
            ]}
          >
            {tab.label}
          </Text>
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={styles.bottomNavItem}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.bottomTabPill,
          isActive && styles.bottomTabPillActive,
          { transform: [{ scale: pressScale }] },
        ]}
      >
        <Animated.View
          style={[
            styles.bottomIconWrap,
            { transform: [{ translateY: iconLift }, { scale: iconScale }] },
          ]}
        >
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
        </Animated.View>

        <Text
          style={[
            styles.bottomNavLabel,
            isActive && styles.bottomNavLabelActive,
          ]}
          numberOfLines={1}
        >
          {tab.label}
        </Text>

        <Animated.View
          style={[
            styles.activeIndicatorBar,
            {
              opacity: activeAnim,
              transform: [{ scaleX: indicatorScale }],
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
};

const AnimatedDesktopTabItem: React.FC<{
  label: string;
  isActive: boolean;
  onPress: () => void;
}> = ({ label, isActive, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateScale(0.95)}
      onPressOut={() => animateScale(1)}
      {...(Platform.OS === 'web'
        ? {
            onHoverIn: () => animateScale(1.03),
            onHoverOut: () => animateScale(1),
          }
        : {})}
    >
      <Animated.View
        style={[
          styles.desktopMenuBtn,
          isActive && styles.desktopMenuBtnActive,
          { transform: [{ scale }] },
        ]}
      >
        <Text
          style={[
            styles.desktopMenuText,
            isActive && styles.desktopMenuTextActive,
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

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
  const [mounted, setMounted] = useState(false);
  const [isFocused, setIsFocused] = useState<boolean>(() =>
    navigation?.isFocused ? navigation.isFocused() : true
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!navigation?.addListener) return;
    if (navigation?.isFocused) {
      setIsFocused(navigation.isFocused());
    }
    const unsubFocus = navigation.addListener('focus', () => setIsFocused(true));
    const unsubBlur = navigation.addListener('blur', () => setIsFocused(false));
    return () => {
      unsubFocus?.();
      unsubBlur?.();
    };
  }, [navigation]);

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
            {desktopTabs.map((tab) => (
              <AnimatedDesktopTabItem
                key={tab.key}
                label={tab.label}
                isActive={activeRoute === tab.key}
                onPress={() => navigateToTab(tab.key)}
              />
            ))}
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

  // KOMPONEN BOTTOM NAVIGATION BAR UNTUK HP (HANYA DIRENDER PADA LAYAR YANG SEDANG AKTIF)
  const bottomBarElement = isFocused ? (
    <View
      style={[
        styles.bottomNavBar,
        Platform.OS === 'web' && ({ position: 'fixed', zIndex: 9999 } as any),
      ]}
    >
      {mobileBottomTabs.map((tab) => (
        <AnimatedMobileTabItem
          key={tab.key}
          tab={tab}
          isActive={activeRoute === tab.key}
          onPress={() => navigateToTab(tab.key)}
        />
      ))}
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

      {isFocused &&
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
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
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