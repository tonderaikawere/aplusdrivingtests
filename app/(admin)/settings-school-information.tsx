import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { useResponsive } from '@/components/useResponsive';

export default function AdminSchoolInformationScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const isWebDesktop = Platform.OS === 'web' && isDashboard;

  const content = (
    <View style={styles.container}>
      {Platform.OS !== 'web' && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="School Information" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.label}>School Name</Text>
          <Text style={styles.value}>A Plus Driving School</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Location</Text>
          <Text style={styles.value}>Bulawayo, Zimbabwe</Text>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="School Information" hideSearch>{content}</AdminWebShell> : content}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appbar: {
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
});
