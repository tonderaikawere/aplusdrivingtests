import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth, useAlert } from '@/template';
import { getStudentProgress, getTestAttempts } from '@/services/database';
import { clearUser } from '@/services/storage';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { Progress as StudentProgress } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showAlert } = useAlert();
  const { isDashboard } = useResponsive();
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);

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
      setRecentAttempts(attemptsData?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleLogout = () => {
    showAlert('Confirm Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          await clearUser();
          router.replace('/login');
        },
      },
    ]);
  };

  const menuItems = [
    { id: 'profile-picture', title: 'Profile picture', icon: 'image', route: '/(student)/profile-picture' },
    { id: 'change-username', title: 'Change username', icon: 'edit', route: '/(student)/change-username' },
    { id: 'change-password', title: 'Change password', icon: 'lock-outline', route: '/(student)/change-password' },
    { id: 'test-history', title: 'Test History', icon: 'history', count: progress?.total_tests_taken || 0, route: '/(student)/test-history' },
    { id: 'certificates', title: 'Certificates', icon: 'card-membership', count: 0, route: '/(student)/certificates' },
  ];

  const content = (
    <Screen edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {user?.full_name?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'S'}
              </Text>
            )}
          </View>
          <Text style={styles.name}>{user?.full_name || 'Student'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <MaterialIcons name="assignment-turned-in" size={24} color={colors.primary} />
            <Text style={styles.statValue}>{progress?.total_tests_passed || 0}</Text>
            <Text style={styles.statLabel}>Tests Passed</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="trending-up" size={24} color={colors.primary} />
            <Text style={styles.statValue}>{Math.round(progress?.average_score || 0)}%</Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="local-fire-department" size={24} color={colors.primary} />
            <Text style={styles.statValue}>{progress?.study_streak_days || 0}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {recentAttempts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Test Results</Text>
            {recentAttempts.map((attempt: any) => (
              <View key={attempt.id} style={styles.historyCard}>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyTitle}>{attempt.tests?.title}</Text>
                  <Text style={styles.historyDate}>
                    {new Date(attempt.completed_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[
                  styles.historyScore,
                  { backgroundColor: attempt.passed ? colors.success : colors.error }
                ]}>
                  <Text style={styles.historyScoreText}>{attempt.score}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.menuItem,
                pressed && styles.menuItemPressed,
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <MaterialIcons name={item.icon as any} size={24} color={colors.textPrimary} />
              <Text style={styles.menuText}>{item.title}</Text>
              {item.count !== undefined && item.count > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.count}</Text>
                </View>
              )}
              <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={24} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Developed by Kawerify Tech</Text>
          <Pressable
            onPress={() => Linking.openURL('https://kawerifytech.com')}
            style={({ pressed }) => pressed && { opacity: 0.8 }}
          >
            <Text style={styles.footerLink}>kawerifytech.com</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Profile">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  name: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  email: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  historyDate: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  historyScore: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  historyScoreText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  menuSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  menuItemPressed: {
    opacity: 0.8,
  },
  menuText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    marginLeft: spacing.md,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginRight: spacing.sm,
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
    marginBottom: spacing.xl,
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.error,
    marginLeft: spacing.sm,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  footerLink: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
});
