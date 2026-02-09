import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { authService, useAuth } from '@/template';
import { getActivityEvents, getAdminOverviewStats } from '@/services/database';
import { ActivityEvent, User } from '@/types';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useResponsive } from '@/components/useResponsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user: currentUser } = useAuth() as any;
  const { isDashboard } = useResponsive();
  const insets = useSafeAreaInsets();
  const [studentsCount, setStudentsCount] = useState(0);
  const [activeTestsCount, setActiveTestsCount] = useState(0);
  const [passRate, setPassRate] = useState(0);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [totalStudySeconds, setTotalStudySeconds] = useState(0);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [usersById, setUsersById] = useState<Record<string, User>>({});

  const load = async () => {
    const users = (await (authService as any).adminListUsers()) as any as User[];
    setStudentsCount(users.filter((u) => u.role === 'student').length);
    setUsersById(Object.fromEntries(users.map((u) => [u.id, u])));

    const overview = await getAdminOverviewStats();
    setActiveTestsCount(overview.activeTestsCount);
    setPassRate(overview.passRate);
    setMaterialsCount(overview.materialsCount);
    setTotalStudySeconds(overview.totalStudySeconds);

    const evs = await getActivityEvents({ limit: 10 });
    setEvents(evs as any);
  };

  const fmtTime = (iso?: string) => {
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const displayUser = (e: ActivityEvent) => {
    const u = e.student_id ? usersById[e.student_id] : undefined;
    return u?.full_name || u?.username || u?.email || (e.student_id ? `Student ${e.student_id}` : 'Student');
  };

  const renderEventText = (e: ActivityEvent) => {
    const who = displayUser(e);
    switch (e.type) {
      case 'material_opened':
        return `${who} opened a study material`;
      case 'material_closed':
        return `${who} finished a study material`;
      case 'video_opened':
        return `${who} opened a video tutorial`;
      case 'video_closed':
        return `${who} finished a video tutorial`;
      case 'test_submitted':
        return `${who} submitted a test attempt`;
      case 'test_timeout':
        return `${who} timed out on a test`;
      case 'test_started':
        return `${who} started a test`;
      case 'user_created':
        return 'New user created';
      default:
        return `${who} activity`;
    }
  };

  const iconForEvent = (e: ActivityEvent) => {
    switch (e.type) {
      case 'test_submitted':
        return { name: 'check-circle', color: colors.success } as const;
      case 'test_timeout':
        return { name: 'timer-off', color: colors.warning } as const;
      case 'material_opened':
      case 'material_closed':
        return { name: 'menu-book', color: colors.info } as const;
      case 'video_opened':
      case 'video_closed':
        return { name: 'play-circle', color: colors.primary } as const;
      case 'user_created':
        return { name: 'person-add', color: colors.info } as const;
      default:
        return { name: 'notifications', color: colors.textMuted } as const;
    }
  };

  useEffect(() => {
    load();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      let interval: any;

      const tick = async () => {
        if (cancelled) return;
        await load();
      };

      tick();
      interval = setInterval(tick, 4000);

      return () => {
        cancelled = true;
        if (interval) clearInterval(interval);
      };
    }, [])
  );

  const stats = useMemo(() => {
    return [
      { id: '1', title: 'Total Students', value: String(studentsCount), icon: 'people', color: colors.primary },
      { id: '2', title: 'Active Tests', value: String(activeTestsCount), icon: 'assignment', color: colors.info },
      { id: '3', title: 'Avg Pass Rate', value: `${Math.round(passRate * 100)}%`, icon: 'trending-up', color: colors.success },
      { id: '4', title: 'Study Materials', value: String(materialsCount), icon: 'book', color: colors.warning },
    ];
  }, [studentsCount, activeTestsCount, passRate, materialsCount]);

  const totalStudyHours = useMemo(() => {
    return (totalStudySeconds / 3600).toFixed(1);
  }, [totalStudySeconds]);

  const isWebDesktop = Platform.OS === 'web' && isDashboard;
  const tabBarAllowance = isWebDesktop ? 0 : 140;
  const scrollPaddingBottom = (isWebDesktop ? spacing.lg : spacing.xxl) + insets.bottom + tabBarAllowance;

  const content = (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[isWebDesktop ? styles.webScrollContent : styles.scrollContent, { paddingBottom: scrollPaddingBottom }]}
    >
      {!isWebDesktop && (
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Hi, {currentUser?.full_name || currentUser?.username || currentUser?.email || 'Admin'}</Text>
            <Text style={styles.subtitle}>Welcome back</Text>
          </View>
        </View>
      )}

      {isWebDesktop && (
        <View style={[styles.greetingCard, styles.greetingCardWeb]}>
          <Text style={styles.greetingTitle}>Hi, {currentUser?.full_name || currentUser?.username || currentUser?.email || 'Admin'}</Text>
          <Text style={styles.greetingSubtitle}>Welcome back</Text>
        </View>
      )}

      <View style={[styles.statsGrid, isWebDesktop && styles.statsGridWeb]}>
        {stats.map((stat) => (
          <View key={stat.id} style={[styles.statCard, isWebDesktop && styles.statCardWeb]}>
            <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
              <MaterialIcons name={stat.icon as any} size={26} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statTitle}>{stat.title}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.webGrid, isWebDesktop ? styles.webGridWeb : styles.webGridMobile]}>
        <View style={[styles.section, !isWebDesktop && styles.sectionMobileFull, isWebDesktop && styles.sectionWebLeft]}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            <Pressable style={styles.quickActionBtn} onPress={() => router.push('/(admin)/students' as any)}>
              <MaterialIcons name="people" size={20} color={colors.textPrimary} />
              <Text style={styles.quickActionText}>Manage Students</Text>
            </Pressable>
            <Pressable style={styles.quickActionBtn} onPress={() => router.push('/(admin)/content' as any)}>
              <MaterialIcons name="library-books" size={20} color={colors.textPrimary} />
              <Text style={styles.quickActionText}>Manage Content</Text>
            </Pressable>
          </View>
          <View style={styles.quickActionsRow}>
            <Pressable style={styles.quickActionBtn} onPress={() => router.push('/(admin)/settings-reports' as any)}>
              <MaterialIcons name="assessment" size={20} color={colors.textPrimary} />
              <Text style={styles.quickActionText}>Reports</Text>
            </Pressable>
            <Pressable style={styles.quickActionBtn} onPress={() => router.push('/(admin)/settings-backup-restore' as any)}>
              <MaterialIcons name="backup" size={20} color={colors.textPrimary} />
              <Text style={styles.quickActionText}>Backup</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Quick Stats</Text>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Test Completion Rate</Text>
              <Text style={styles.progressValue}>{Math.round(passRate * 100)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${Math.round(passRate * 100)}%` }]} />
            </View>
          </View>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Total Study Hours</Text>
              <Text style={styles.progressValue}>{totalStudyHours}h</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '100%' }]} />
            </View>
          </View>
        </View>

        <View style={[styles.section, !isWebDesktop && styles.sectionMobileFull, isWebDesktop && styles.sectionWebRight]}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <Pressable onPress={() => router.push('/(admin)/settings-reports' as any)} style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.85 }]}>
              <Text style={styles.linkBtnText}>View all</Text>
              <MaterialIcons name="chevron-right" size={18} color={colors.primary} />
            </Pressable>
          </View>

          {events.map((e) => {
            const icon = iconForEvent(e);
            return (
              <View key={e.id} style={styles.activityCard}>
                <MaterialIcons name={icon.name as any} size={20} color={icon.color} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>{renderEventText(e)}</Text>
                  <Text style={styles.activityTime}>{fmtTime(e.created_at)}</Text>
                </View>
              </View>
            );
          })}

          {events.length === 0 && (
            <View style={styles.activityCard}>
              <MaterialIcons name="hourglass-empty" size={20} color={colors.textMuted} />
              <View style={styles.activityContent}>
                <Text style={styles.activityText}>No recent activity yet</Text>
                <Text style={styles.activityTime}>-</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="Dashboard">{content}</AdminWebShell> : content}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 0,
    paddingTop: spacing.lg,
    paddingHorizontal: 0,
  },
  webScrollContent: {
    paddingBottom: 0,
    paddingTop: 0,
    paddingHorizontal: 0,
  },
  header: {
    padding: 0,
    marginBottom: spacing.lg,
  },
  greetingCard: {
    marginHorizontal: 0,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  greetingCardWeb: {
    marginHorizontal: 0,
  },
  greetingTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  greetingSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.lg,
  },
  statsGridWeb: {
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    margin: '1%',
    alignItems: 'center',
  },
  statCardWeb: {
    width: '24%',
    margin: '0.5%',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'flex-start',
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  statTitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    padding: 0,
    marginBottom: spacing.lg,
  },
  webGrid: {
    flexDirection: 'row',
    paddingHorizontal: 0,
    paddingBottom: 0,
    flexWrap: 'wrap',
  },
  webGridMobile: {
    flexDirection: 'column',
  },
  webGridWeb: {
    alignItems: 'stretch',
  },
  sectionMobileFull: {
    width: '100%',
  },
  sectionWebLeft: {
    padding: 0,
    marginBottom: 0,
    flex: 1,
    minWidth: 320,
    marginRight: spacing.lg,
  },
  sectionWebRight: {
    padding: 0,
    flex: 1,
    minWidth: 320,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  linkBtnText: {
    color: colors.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  quickActionsRow: {
    flexDirection: 'column',
    marginBottom: spacing.md,
  },
  quickActionBtn: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    flexShrink: 1,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activityContent: {
    flex: 1,
    minWidth: 0,
  },
  activityText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  activityTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    flexWrap: 'wrap',
    rowGap: spacing.xs,
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  progressValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
    marginLeft: spacing.sm,
    flexShrink: 0,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
});
