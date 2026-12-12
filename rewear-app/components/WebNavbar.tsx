import { Ionicons } from '@expo/vector-icons';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
    showFlash,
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
      if (routeName === 'Home') {
        navigation.navigate('Home', { screen: 'HomeList' });
      } else {
        navigation.navigate(routeName);
      }
      return;
    }

    const parentNav = navigation?.getParent?.();
    const parentRoutes: string[] = parentNav?.getState?.()?.routeNames || [];
    if (parentRoutes.includes(routeName)) {
      if (routeName === 'Home') {
        parentNav.navigate('Home', { screen: 'HomeList' });
      } else {
        parentNav.navigate(routeName);
      }
      return;
    }

    navigation?.navigate?.(routeName);
  };

  const handleAuthAction = async () => {
    let rootNav = navigation;
    while (rootNav?.getParent?.()) {
      rootNav = rootNav.getParent();
    }

    if (currentUser) {
      const executeLogout = async () => {
        showFlash?.('Anda telah keluar dari akun.');
        await logoutUser();
        if (rootNav?.reset) {
          rootNav.reset({
            index: 0,
            routes: [{ name: 'Welcome' }],
          });
        } else {
          rootNav?.navigate?.('Welcome');
        }
      };

      if (Platform.OS === 'web') {
        if (window.confirm('Yakin ingin keluar dari akun?')) {
          await executeLogout();
        }
        return;
      }

      Alert.alert('Konfirmasi Keluar', 'Yakin ingin keluar dari akun?', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: executeLogout },
      ]);
      return;
    }

    rootNav?.navigate?.('Login');
  };

  const desktopTabs = [
    { key: 'Home', label: 'Katalog' },
    { key: 'Explore', label: 'Cari & Filter' },
    { key: 'Sell', label: 'Unggah Pakaian' },
    { key: 'Profile', label: userHandle },
  ];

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

  return (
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
  );
}

const styles = StyleSheet.create({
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
});