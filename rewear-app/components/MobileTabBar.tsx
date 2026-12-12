import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/theme';
import { useStore } from '../context/StoreContext';

export default function MobileTabBar({ state, navigation }: BottomTabBarProps) {
  const { orders, startEditing } = useStore();

  // Sembunyikan bottom bar saat membuka Detail Produk agar tombol transaksi tidak tertutup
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
    isCenterAction?: boolean;
    badge?: number;
  }[] = [
    { name: 'Home', label: 'Katalog', icon: 'grid-outline', iconActive: 'grid' },
    { name: 'Explore', label: 'Cari', icon: 'search-outline', iconActive: 'search' },
    {
      name: 'Sell',
      label: 'Unggah',
      icon: 'add-circle-outline',
      iconActive: 'add-circle',
      isCenterAction: true,
    },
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
      pointerEvents="auto"
      style={[
        styles.bottomBar,
        Platform.OS === 'web' && ({ touchAction: 'manipulation', userSelect: 'none' } as any),
      ]}
    >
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

        if (meta.isCenterAction) {
          return (
            <Pressable
              key={route.key}
              style={({ pressed }) => [
                styles.tabItem,
                Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'manipulation' } as any),
                pressed && { opacity: 0.82, transform: [{ scale: 0.94 }] },
              ]}
              onPress={onPress}
            >
              <View style={[styles.centerCircle, isFocused && styles.centerCircleActive]}>
                <Ionicons name={isFocused ? 'checkmark' : 'add'} size={22} color={Colors.surface} />
              </View>
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {meta.label}
              </Text>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={route.key}
            style={({ pressed }) => [
              styles.tabItem,
              Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'manipulation' } as any),
              pressed && { opacity: 0.78, transform: [{ scale: 0.94 }] },
            ]}
            onPress={onPress}
          >
            <View style={[styles.tabPill, isFocused && styles.tabPillActive]}>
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
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    position: 'relative',
    zIndex: 100,
    elevation: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 2,
    minWidth: 56,
  },
  tabPillActive: {
    backgroundColor: Colors.primarySoft,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    height: 22,
  },
  centerCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -12,
    marginBottom: 2,
  },
  centerCircleActive: {
    backgroundColor: '#3D0E16',
    borderWidth: 2,
    borderColor: Colors.primarySoft,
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
    width: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginTop: 2,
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