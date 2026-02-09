import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { useResponsive } from '@/components/useResponsive';

export default function AdminNotificationsSettingsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const isWebDesktop = Platform.OS === 'web' && isDashboard;

  const content = (
    <View style={styles.container}>
      {Platform.OS !== 'web' && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Notifications" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>Coming soon</Text>
          <Text style={styles.text}>Configure notification templates and delivery channels here.</Text>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="Notifications" hideSearch>{content}</AdminWebShell> : content}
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
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  text: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
