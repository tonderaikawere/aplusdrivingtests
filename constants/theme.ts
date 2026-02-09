import { Appearance } from 'react-native';

export type ColorSchemeName = 'light' | 'dark';

export const darkColors = {
  // Brand Colors
  primary: '#DC143C', // Crimson Red
  primaryDark: '#B01030',
  primaryLight: '#FF4757',

  // Neutrals
  black: '#000000',
  darkGray: '#1a1a1a',
  gray: '#333333',
  lightGray: '#666666',
  white: '#FFFFFF',
  offWhite: '#F5F5F5',

  // Semantic
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Backgrounds
  background: '#000000',
  surface: '#1a1a1a',
  surfaceLight: '#2a2a2a',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#999999',
  textMuted: '#666666',

  // Borders
  border: '#333333',
  borderLight: '#404040',
} as const;

export const lightColors = {
  // Brand Colors
  primary: '#DC143C',
  primaryDark: '#B01030',
  primaryLight: '#FF4757',

  // Neutrals
  black: '#000000',
  darkGray: '#1a1a1a',
  gray: '#333333',
  lightGray: '#8A8A8A',
  white: '#FFFFFF',
  offWhite: '#F5F5F5',

  // Semantic
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Backgrounds
  background: '#FFFFFF',
  surface: '#F5F6F8',
  surfaceLight: '#FFFFFF',

  // Text
  textPrimary: '#0B0C0F',
  textSecondary: '#374151',
  textMuted: '#6B7280',

  // Borders
  border: '#E6E8EE',
  borderLight: '#F0F2F6',
} as const;

export const getAppColors = (scheme?: ColorSchemeName | null) =>
  (scheme === 'light' ? lightColors : darkColors) as typeof darkColors;

export const colors = new Proxy({} as typeof darkColors, {
  get(_target, prop: keyof typeof darkColors) {
    const scheme = Appearance.getColorScheme() as any;
    return (getAppColors(scheme) as any)[prop];
  },
});

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};
