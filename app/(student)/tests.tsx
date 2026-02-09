import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Linking, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { getTests } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';

export default function TestsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const isWebDashboard = Platform.OS === 'web' && isDashboard;
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const data = await getTests();

      const onlyExamLike = (Array.isArray(data) ? data : []).filter((t: any) => {
        const rawType = typeof t?.test_type === 'string' ? t.test_type.trim().toLowerCase() : '';
        return rawType !== 'practice';
      });

      onlyExamLike.sort((a: any, b: any) => {
        const ao = typeof a?.order_index === 'number' ? a.order_index : Number(a?.order_index);
        const bo = typeof b?.order_index === 'number' ? b.order_index : Number(b?.order_index);
        const aok = Number.isFinite(ao);
        const bok = Number.isFinite(bo);
        if (aok && bok && ao !== bo) return ao - bo;
        if (aok && !bok) return -1;
        if (!aok && bok) return 1;
        return String(a?.title || '').localeCompare(String(b?.title || ''));
      });

      setTests(onlyExamLike);
    } catch (error) {
      console.error('Error loading tests:', error);
      const msg = (error as any)?.message ? String((error as any).message) : 'Failed to load tests';
      setLoadError(msg);
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTests();
    setRefreshing(false);
  };

  const content = (
    <Screen>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Tests</Text>
          <Text style={styles.subtitle}>Take an exam-style test</Text>
        </View>

        {isWebDashboard ? (
          <View style={[styles.content, styles.scrollContent]}>
          <View style={styles.infoCard}>
            <MaterialIcons name="info-outline" size={20} color={colors.info} />
            <Text style={styles.infoText}>
              Exam mode simulates real test conditions with time limits and no hints
            </Text>
          </View>

          {loading && !refreshing && (
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>Loading tests…</Text>
            </View>
          )}

          {!!loadError && (
            <View style={styles.errorCard}>
              <MaterialIcons name="error-outline" size={20} color={colors.error} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.errorTitle}>Can’t load tests</Text>
                <Text style={styles.errorText} numberOfLines={4}>{loadError}</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(student)/unlock-access' as any)}
                style={({ pressed }) => [styles.errorBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.errorBtnText}>Unlock</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.supportCard}>
            <Text style={styles.supportTitle}>Need help or more info?</Text>
            <Text style={styles.supportText}>
              For lessons, schedules, and driving school info, visit A Plus. For app issues, use Help & Support.
            </Text>
            <View style={styles.supportLinksRow}>
              <Pressable
                onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
                style={({ pressed }) => [styles.supportLinkBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.supportLinkText}>A Plus Website</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(student)/help-support' as any)}
                style={({ pressed }) => [styles.supportLinkBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.supportLinkText}>Help & Support</Text>
              </Pressable>
            </View>
          </View>

          {tests.map((test) => (
            <Pressable
              key={test.id}
              style={({ pressed }) => [
                styles.testCard,
                pressed && styles.testCardPressed,
              ]}
              onPress={() => router.push(`/(student)/take-test/${test.id}` as any)}
            >
              <View style={styles.testHeader}>
                <View style={styles.testInfo}>
                  <Text style={styles.testTitle}>{test.title}</Text>
                  <Text style={styles.testDescription}>{test.description}</Text>
                </View>
              </View>

              <View style={styles.testMeta}>
                <View style={styles.metaItem}>
                  <MaterialIcons name="question-answer" size={16} color={colors.textMuted} />
                  <Text style={styles.metaText}>{(test.questions?.length ?? test.test_questions?.[0]?.count ?? 0)} Questions</Text>
                </View>
                {test.time_limit && (
                  <View style={styles.metaItem}>
                    <MaterialIcons name="timer" size={16} color={colors.textMuted} />
                    <Text style={styles.metaText}>{test.time_limit} mins</Text>
                  </View>
                )}
                <View style={styles.metaItem}>
                  <MaterialIcons name="check-circle" size={16} color={colors.textMuted} />
                  <Text style={styles.metaText}>{test.passing_score}% to pass</Text>
                </View>
              </View>

              <View style={styles.testFooter}>
                <Text style={styles.startText}>Start Test</Text>
                <MaterialIcons name="arrow-forward" size={20} color={colors.primary} />
              </View>
            </Pressable>
          ))}

          {!loading && tests.length === 0 && (
            <View style={styles.emptyState}>
              <Image
                source={require('@/assets/images/empty-tests.png')}
                style={styles.emptyImage}
                contentFit="contain"
                transition={200}
              />
              <Text style={styles.emptyTitle}>No Tests Available</Text>
              <Text style={styles.emptyText}>
                {loadError ? 'Fix the error above, then pull to refresh.' : 'If you just created tests, pull to refresh or wait a moment.'}
              </Text>
            </View>
          )}
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
          >
            <View style={styles.infoCard}>
              <MaterialIcons name="info-outline" size={20} color={colors.info} />
              <Text style={styles.infoText}>
                Exam mode simulates real test conditions with time limits and no hints
              </Text>
            </View>

            {loading && !refreshing && (
              <View style={styles.loadingCard}>
                <Text style={styles.loadingText}>Loading tests…</Text>
              </View>
            )}

            {!!loadError && (
              <View style={styles.errorCard}>
                <MaterialIcons name="error-outline" size={20} color={colors.error} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.errorTitle}>Can’t load tests</Text>
                  <Text style={styles.errorText} numberOfLines={4}>{loadError}</Text>
                </View>
                <Pressable
                  onPress={() => router.push('/(student)/unlock-access' as any)}
                  style={({ pressed }) => [styles.errorBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.errorBtnText}>Unlock</Text>
                </Pressable>
              </View>
            )}

            <View style={styles.supportCard}>
              <Text style={styles.supportTitle}>Need help or more info?</Text>
              <Text style={styles.supportText}>
                For lessons, schedules, and driving school info, visit A Plus. For app issues, use Help & Support.
              </Text>
              <View style={styles.supportLinksRow}>
                <Pressable
                  onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
                  style={({ pressed }) => [styles.supportLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.supportLinkText}>A Plus Website</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(student)/help-support' as any)}
                  style={({ pressed }) => [styles.supportLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.supportLinkText}>Help & Support</Text>
                </Pressable>
              </View>
            </View>

            {tests.map((test) => (
              <Pressable
                key={test.id}
                style={({ pressed }) => [
                  styles.testCard,
                  pressed && styles.testCardPressed,
                ]}
                onPress={() => router.push(`/(student)/take-test/${test.id}` as any)}
              >
                <View style={styles.testHeader}>
                  <View style={styles.testInfo}>
                    <Text style={styles.testTitle}>{test.title}</Text>
                    <Text style={styles.testDescription}>{test.description}</Text>
                  </View>
                </View>

                <View style={styles.testMeta}>
                  <View style={styles.metaItem}>
                    <MaterialIcons name="question-answer" size={16} color={colors.textMuted} />
                    <Text style={styles.metaText}>{(test.questions?.length ?? test.test_questions?.[0]?.count ?? 0)} Questions</Text>
                  </View>
                  {test.time_limit && (
                    <View style={styles.metaItem}>
                      <MaterialIcons name="timer" size={16} color={colors.textMuted} />
                      <Text style={styles.metaText}>{test.time_limit} mins</Text>
                    </View>
                  )}
                  <View style={styles.metaItem}>
                    <MaterialIcons name="check-circle" size={16} color={colors.textMuted} />
                    <Text style={styles.metaText}>{test.passing_score}% to pass</Text>
                  </View>
                </View>

                <View style={styles.testFooter}>
                  <Text style={styles.startText}>Start Test</Text>
                  <MaterialIcons name="arrow-forward" size={20} color={colors.primary} />
                </View>
              </Pressable>
            ))}

            {!loading && tests.length === 0 && (
              <View style={styles.emptyState}>
                <Image
                  source={require('@/assets/images/empty-tests.png')}
                  style={styles.emptyImage}
                  contentFit="contain"
                  transition={200}
                />
                <Text style={styles.emptyTitle}>No Tests Available</Text>
                <Text style={styles.emptyText}>
                  {loadError ? 'Fix the error above, then pull to refresh.' : 'If you just created tests, pull to refresh or wait a moment.'}
                </Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Tests">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: `${colors.error}55`,
    backgroundColor: `${colors.error}10`,
    padding: spacing.md,
    borderRadius: 14,
    marginBottom: spacing.lg,
  },
  errorTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  errorText: {
    marginTop: 2,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  errorBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${colors.error}66`,
    backgroundColor: colors.surface,
  },
  errorBtnText: {
    color: colors.error,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  loadingCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },
  header: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  supportCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  supportTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  supportText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  supportLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  supportLinkBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  supportLinkText: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  testCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  testCardPressed: {
    opacity: 0.8,
  },
  testHeader: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  testInfo: {
    flex: 1,
  },
  testTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  testDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  testMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  testFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  startText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyImage: {
    width: 200,
    height: 200,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
