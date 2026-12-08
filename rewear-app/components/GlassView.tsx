import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors } from '../constants/theme';

interface GlassViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  variant?: 'cream' | 'white' | 'maroon';
}

export default function GlassView({
  children,
  style,
  intensity = 80,
  variant = 'white',
}: GlassViewProps) {
  const overlayColor =
    variant === 'maroon'
      ? Colors.glassMaroon
      : variant === 'cream'
      ? Colors.glassCream
      : Colors.glassLight;

  const borderColor = variant === 'maroon' ? 'rgba(255,255,255,0.28)' : Colors.glassBorder;

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.base,
          {
            backgroundColor: overlayColor,
            borderColor,
            backdropFilter: 'blur(24px) saturate(190%)',
            WebkitBackdropFilter: 'blur(24px) saturate(190%)',
            boxShadow:
              '0 10px 30px rgba(89, 22, 34, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)',
          } as any,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.base, { borderColor, overflow: 'hidden' }, style]}>
      <BlurView
        intensity={intensity}
        tint={variant === 'maroon' ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    shadowColor: '#2B0B11',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
    elevation: 8,
  },
});
