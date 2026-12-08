import { Platform, StatusBar } from 'react-native';

export const Colors = {
  primary: '#591622',
  primaryDark: '#3D0E17',
  primarySoft: '#F3E6E8',
  accent: '#A64B2A',
  accentSoft: '#F8EBE6',
  background: '#F7F2EC',
  surface: '#FFFFFF',
  surfaceAlt: '#EFE9E1',
  glassLight: 'rgba(255, 255, 255, 0.52)',
  glassCream: 'rgba(250, 245, 239, 0.58)',
  glassMaroon: 'rgba(89, 22, 34, 0.82)',
  glassBorder: 'rgba(255, 255, 255, 0.88)',
  glassHairline: 'rgba(89, 22, 34, 0.14)',
  ink: '#1C1718',
  inkMuted: '#6D6465',
  hairline: '#E3DBD2',
  badgeJual: 'rgba(89, 22, 34, 0.82)',
  badgeTukar: 'rgba(166, 75, 42, 0.84)',
  badgeDonasi: 'rgba(46, 90, 68, 0.84)',
  successBg: '#EAF5EE',
  successBorder: '#97C9AA',
  successText: '#1B4D32',
  errorBg: '#FBECEB',
  errorBorder: '#E5A39E',
  errorText: '#8A1F18',
};

export const Fonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, "Times New Roman", serif',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  }),
};

export const StatusBarInset = Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0;
