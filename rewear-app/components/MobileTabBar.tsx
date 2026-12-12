import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/theme';
import { useStore } from '../context/StoreContext';
import GlassView from './GlassView';

export default function MobileTabBar({ state, navigation }: BottomTabBarProps) {
  const { orders, startEditing } = useStore();

  // Sembunyikan bilah bawah saat membuka Detail Produk agar tombol Beli/Tukar/Donasi bisa diklik
  const currentTabRoute = state.routes[state.index];
  const nestedState = currentTabRoute?.state as any;
  const nestedRouteName = nestedState?.routes?.[nestedState.index ?? 0]?.name;
  if (nestedRouteName === 'Detail') {
    return null;
  }

  const items: {
    name: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconActive: keyof typeof Ionicons.glyphMap;
    badge?: number;
  }[] = [
    { name: 'Home', label: 'Katalog', icon: 'home-outline', iconActive: 'home' },
    { name: 'Explore', label: 'Cari', icon: 'search-outline', iconActive: 'search' },
    { name: 'Sell', label: 'Unggah', icon: 'add-circle-outline', iconActive: 'add-circle' },
    {
      name: 'Orders',
      label: 'Pesanan',
      icon: 'bag-outline',
      iconActive: 'bag',
      badge: orders.length,
    },
    { name: 'Profile', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
  ];

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.floatingAnchor,
        Platform.OS === 'web' &&
          ({
            position: 'fixed',
            left: 12,
            right: 12,
            bottom: 12,
            zIndex: 9999,
            touchAction: 'manipulation',
            userSelect: 'none',
          } as any),
      ]}
    >
      <GlassView variant="white" intensity={85} style={styles.dock}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = items.find((i) => i.name === route.name);
          if (!meta) return null;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (event.defaultPrevented) return;

            if (route.name === 'Sell') {
              startEditing(null);
            }

            if (route.name === 'Home') {
              navigation.navigate('Home', { screen: 'HomeList' });
            } else if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              style={({ pressed }) => [
                styles.tabItem,
                isFocused && styles.tabItemActive,
                Platform.OS === 'web' &&
                  ({
                    cursor: 'pointer',
                    touchAction: 'manipulation',
                    transition: 'background-color 0.15s ease, transform 0.12s ease',
                  } as any),
                pressed && { opacity: 0.78, transform: [{ scale: 0.93 }] },
              ]}
              onPress={onPress}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={isFocused ? meta.iconActive : meta.icon}
                  size={20}
                  color={isFocused ? Colors.primary : Colors.inkMuted}
                />
                {typeof meta.badge === 'number' && meta.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{meta.badge}</Text>
                  </View>
                )}
              </View>
              <Text
                style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
                numberOfLines={1}
              >
                {meta.label}
              </Text>
              {isFocused && <View style={styles.activeBar} />}
            </Pressable>
          );
        })}
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingAnchor: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: Platform.OS === 'ios' ? 20 : 14,
    zIndex: 9999,
  },
  dock: {
    flexDirection: 'row',
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.hairline,
    shadowColor: '#2B0D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: 'rgba(89, 22, 34, 0.12)',
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.inkMuted,
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  activeBar: {
    width: 14,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginTop: 1,
  },
  badge: {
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
  badgeText: {
    color: Colors.surface,
    fontSize: 9,
    fontWeight: '700',
  },
});