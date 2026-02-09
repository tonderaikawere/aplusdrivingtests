import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/template';
import { getStudentProgress, getTestAttempts } from '@/services/database';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { Progress as StudentProgress } from '@/types';

export default function StudentHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isDashboard } = useResponsive();
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      const [progressData, attemptsData] = await Promise.all([
        getStudentProgress(user.id),
        getTestAttempts(user.id),
      ]);

      setProgress(progressData);
      setRecentAttempts(attemptsData?.slice(0, 2) || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const quickActions = [
    { id: '1', title: 'Study Materials', subtitle: 'Highway Code, tips & guides', icon: 'book', route: '/(student)/study' },
    { id: '2', title: 'Take Test', subtitle: 'Practice or exam mode', icon: 'assignment', route: '/(student)/tests' },
    { id: '3', title: 'Exercises', subtitle: 'Lessons & practice', icon: 'fitness-center', route: '/(student)/exercise' },
    { id: '4', title: 'My Notes', subtitle: 'Save what you learn', icon: 'note', route: '/(student)/notes' },
    { id: '5', title: 'Progress', subtitle: 'Track your results', icon: 'trending-up', route: '/(student)/profile' },
  ];

  const primaryActions = [
    {
      id: 'p1',
      title: 'Start Practice',
      subtitle: 'Build confidence with practice tests',
      icon: 'play-circle',
      route: '/(student)/tests',
    },
    {
      id: 'p2',
      title: 'Exam Mode',
      subtitle: '25 questions • 15 minutes',
      icon: 'timer',
      route: '/(student)/tests',
    },
  ];

  const content = (
    <Screen>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hi, {user?.full_name || user?.username || 'Student'}</Text>
            <Text style={styles.name} numberOfLines={1}>
              Welcome back
            </Text>
            <Text style={styles.subGreeting}>
              Keep going—small daily progress adds up.
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable style={styles.iconButton} onPress={() => router.push('/(student)/notifications' as any)}>
              <MaterialIcons name="notifications-none" size={22} color={colors.textPrimary} />
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => router.push('/(student)/profile' as any)}>
              <MaterialIcons name="person-outline" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroBadge}>
              <MaterialIcons name="verified" size={18} color={colors.white} />
              <Text style={styles.heroBadgeText}>APlus Student</Text>
            </View>
            <Text style={styles.heroTitle}>Your Progress Snapshot</Text>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{progress?.total_tests_taken || 0}</Text>
              <Text style={styles.heroStatLabel}>Taken</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{Math.round(progress?.average_score || 0)}%</Text>
              <Text style={styles.heroStatLabel}>Average</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{progress?.total_tests_passed || 0}</Text>
              <Text style={styles.heroStatLabel}>Passed</Text>
            </View>
          </View>

          <View style={styles.heroCTA}>
            {primaryActions.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => router.push(a.route as any)}
                style={({ pressed }) => [styles.primaryAction, pressed && styles.primaryActionPressed]}
              >
                <View style={styles.primaryActionIcon}>
                  <MaterialIcons name={a.icon as any} size={22} color={colors.white} />
                </View>
                <View style={styles.primaryActionText}>
                  <Text style={styles.primaryActionTitle}>{a.title}</Text>
                  <Text style={styles.primaryActionSubtitle}>{a.subtitle}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.white} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsList}>
            {quickActions.map((action, idx) => (
              <Pressable
                key={action.id}
                style={({ pressed }) => [
                  styles.actionRow,
                  idx === quickActions.length - 1 && styles.actionRowLast,
                  pressed && styles.actionRowPressed,
                ]}
                onPress={() => router.push(action.route as any)}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons name={action.icon as any} size={22} color={colors.primary} />
                </View>
                <View style={styles.actionText}>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionSubtitle}>{(action as any).subtitle}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        </View>

        {recentAttempts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Tests</Text>
            {recentAttempts.map((attempt: any) => (
              <View key={attempt.id} style={styles.attemptCard}>
                <View style={styles.attemptHeader}>
                  <View style={styles.attemptInfo}>
                    <Text style={styles.attemptTitle}>{attempt.tests?.title}</Text>
                    <Text style={styles.attemptDate}>
                      {new Date(attempt.completed_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={[
                    styles.scoreBadge,
                    { backgroundColor: attempt.passed ? colors.success : colors.error }
                  ]}>
                    <Text style={styles.scoreText}>{attempt.score}%</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Home">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
    paddingRight: spacing.md,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  greeting: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    letterSpacing: 0.2,
  },
  name: {
    fontSize: 32,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  subGreeting: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: 18,
    padding: spacing.lg,
    backgroundColor: colors.primary,
  },
  heroTop: {
    marginBottom: spacing.md,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: spacing.sm,
  },
  heroBadgeText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginLeft: spacing.xs,
  },
  heroTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 14,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: spacing.sm,
  },
  heroStatValue: {
    fontSize: 26,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  heroStatLabel: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: spacing.xs,
  },
  heroCTA: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 14,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  primaryActionPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  primaryActionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  primaryActionText: {
    flex: 1,
  },
  primaryActionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  primaryActionSubtitle: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  actionsList: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionRowLast: {
    borderBottomWidth: 0,
  },
  actionRowPressed: {
    opacity: 0.9,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(220, 20, 60, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  actionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  attemptCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attemptInfo: {
    flex: 1,
  },
  attemptTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  attemptDate: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  scoreBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  scoreText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
});
