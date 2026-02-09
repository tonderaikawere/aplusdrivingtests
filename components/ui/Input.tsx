import React from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { spacing, typography, borderRadius } from '@/constants/theme';
import { useAppColors } from '@/hooks/useAppColors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: any;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle,
  style,
  ...props
}) => {
  const colors = useAppColors();
  const hasLabel = typeof label === 'string' && label.trim().length > 0;

  return (
    <View style={[styles.container, containerStyle]}>
      {hasLabel ? (
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      ) : null}
      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: error ? colors.error : colors.border },
          style,
        ]}
        placeholderTextColor={colors.textMuted}
        {...props}
      />
      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  input: {
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.sizes.md,
    borderWidth: 1,
    minHeight: 48,
  },
  error: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
});
