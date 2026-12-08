import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleProp, View, ViewStyle } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

interface SmoothViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function SmoothView({ children, style }: SmoothViewProps) {
  const isFocused = useIsFocused();
  const opacity = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    if (Platform.OS !== 'web' && isFocused) {
      opacity.setValue(0.96);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [isFocused, opacity]);

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          {
            flex: 1,
            height: '100%',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          } as any,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <Animated.View style={[{ flex: 1, minHeight: 0, opacity }, style]}>
      {children}
    </Animated.View>
  );
}
