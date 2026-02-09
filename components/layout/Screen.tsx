import React from 'react';
import { Platform, View, StyleSheet, ViewStyle, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '@/constants/theme';
import { useAppColors } from '@/hooks/useAppColors';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  noPaddingHorizontal?: boolean;
}

export const Screen: React.FC<ScreenProps> = ({ 
  children, 
  style,
  edges = ['top', 'bottom', 'left', 'right'],
  noPaddingHorizontal = false,
}) => {
  const insets = useSafeAreaInsets();
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const isWebPhone = Platform.OS === 'web' && width > 0 && width < 768;
  
  const paddingTop = edges.includes('top') ? insets.top : 0;
  const baselineBottom = Platform.OS === 'web' ? (isWebPhone ? spacing.md : 0) : spacing.sm;
  const paddingBottom = (edges.includes('bottom') ? insets.bottom : 0) + baselineBottom;
  const paddingLeft = edges.includes('left') ? insets.left : 0;
  const paddingRight = edges.includes('right') ? insets.right : 0;
  const baseHorizontal =
    noPaddingHorizontal
      ? 0
      : Platform.OS === 'web'
        ? isWebPhone
          ? spacing.lg
          : 0
        : spacing.lg;

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.background },
        {
          paddingTop,
          paddingBottom,
          paddingLeft: paddingLeft + baseHorizontal,
          paddingRight: paddingRight + baseHorizontal,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
