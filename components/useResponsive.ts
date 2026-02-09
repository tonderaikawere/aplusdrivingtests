import { Platform, useWindowDimensions } from 'react-native';

export const BREAKPOINTS = {
  dashboard: 768,
};

export function useResponsive() {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDashboard = isWeb && width >= BREAKPOINTS.dashboard;
  return { width, isWeb, isDashboard };
}
