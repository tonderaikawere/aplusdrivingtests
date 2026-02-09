import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { useAuth } from '@/template';
import { getTestAttempts } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';

export default function StudentTestHistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isDashboard } = useResponsive();
  const [attempts, setAttempts] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    getTestAttempts(user.id)
      .then((data) => setAttempts(data || []))
      .catch((e) => console.error('Failed to load attempts:', e));
  }, [user]);

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Test History" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>Tip</Text>
            <Text style={styles.tipText}>
              Review your lowest scoring topics and write short notes. Consistency improves pass rates.
            </Text>
            <View style={styles.tipLinksRow}>
              <Pressable
                onPress={() => router.push('/(student)/tests' as any)}
                style={({ pressed }) => [styles.tipLinkBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.tipLinkText}>Go to Tests</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(student)/help-support' as any)}
                style={({ pressed }) => [styles.tipLinkBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.tipLinkText}>Help & Support</Text>
              </Pressable>
            </View>
          </View>

          {attempts.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.title}>No test attempts yet</Text>
              <Text style={styles.text}>Your completed tests will appear here.</Text>
            </View>
          ) : (
            attempts.map((a) => (
              <View key={a.id} style={styles.attemptCard}>
                <View style={styles.attemptInfo}>
                  <Text style={styles.attemptTitle}>{a.tests?.title || 'Test'}</Text>
                  <Text style={styles.attemptDate}>{new Date(a.completed_at).toLocaleString()}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: a.passed ? colors.success : colors.error }]}>
                  <Text style={styles.badgeText}>{a.score}%</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="History">{content}</StudentWebShell> : content;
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
    gap: spacing.sm,
  },
  tipCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  tipTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tipText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  tipLinksRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  tipLinkBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  tipLinkText: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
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
  attemptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
  },
  attemptInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  attemptTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  attemptDate: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  badgeText: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
});
