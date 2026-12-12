import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, StatusBarInset } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';

interface MobileBackHeaderProps {
  navigation: any;
  title: string;
  subtitle?: string;
}

export default function MobileBackHeader({
  navigation,
  title,
  subtitle,
}: MobileBackHeaderProps) {
  const { isWide } = useResponsive();

  // Di layar desktop sudah ada WebNavbar, jadi header ini hanya tampil di HP
  if (isWide) return null;

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('Home');
    }
  };

  return (
    <View
      style={[
        styles.bar,
        { paddingTop: (Platform.OS === 'web' ? 10 : StatusBarInset + 8) },
      ]}
    >
      <TouchableOpacity
        style={styles.backBtn}
        activeOpacity={0.8}
        onPress={handleBack}
      >
        <Ionicons name="arrow-back" size={18} color={Colors.primary} />
        <Text style={styles.backText}>Kembali</Text>
      </TouchableOpacity>

      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={styles.homeChip}
        activeOpacity={0.8}
        onPress={() => navigation?.navigate?.('Home')}
      >
        <Ionicons name="grid-outline" size={15} color={Colors.primary} />
        <Text style={styles.homeChipText}>Katalog</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    zIndex: 25,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  backText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.ink,
  },
  subtitle: {
    fontSize: 10.5,
    color: Colors.inkMuted,
  },
  homeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  homeChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.primary,
  },
});