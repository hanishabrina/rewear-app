import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import GlassView from './GlassView';
import { Colors } from '../constants/theme';

export default function MobileTabBar({ state, navigation }: BottomTabBarProps) {
  const items: {
    name: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconActive: keyof typeof Ionicons.glyphMap;
  }[] = [
    { name: 'Home', label: 'Katalog', icon: 'home-outline', iconActive: 'home' },
    { name: 'Explore', label: 'Cari', icon: 'search-outline', iconActive: 'search' },
    { name: 'Sell', label: 'Unggah', icon: 'add-circle-outline', iconActive: 'add-circle' },
    { name: 'Profile', label: 'Akun', icon: 'person-outline', iconActive: 'person' },
  ];

  return (
    <View style={styles.floatingAnchor} pointerEvents="box-none">
      <GlassView variant="white" intensity={75} style={styles.dock}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = items.find((i) => i.name === route.name) || items[0];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (event.defaultPrevented) return;

            if (route.name === 'Home') {
              navigation.navigate('Home', { screen: 'HomeList' });
            } else if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
              activeOpacity={0.75}
              onPress={onPress}
            >
              <Ionicons
                name={isFocused ? meta.iconActive : meta.icon}
                size={20}
                color={isFocused ? Colors.primary : Colors.inkMuted}
              />
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{meta.label}</Text>
            </TouchableOpacity>
          );
        })}
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingAnchor: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 20 : 14,
    zIndex: 40,
  },
  dock: {
    flexDirection: 'row',
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 8,
    gap: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 12,
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: 'rgba(89, 22, 34, 0.11)',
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
});
