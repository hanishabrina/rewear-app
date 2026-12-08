import { useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const isDesktop = width >= 1100;
  const numColumns = isDesktop ? 3 : isWide ? 2 : 2;

  return { width, isWide, isDesktop, numColumns };
}
