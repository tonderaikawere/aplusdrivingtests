import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { useAuth } from '@/template';
import { getStudentProgress } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';
import { BADGES } from '@/constants/badges';

export default function StudentCertificatesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [badgeLevel, setBadgeLevel] = useState(0);

  const { isDashboard } = useResponsive();

  const badges = useMemo(() => BADGES, []);

  useEffect(() => {
    if (!user?.id) return;
    getStudentProgress(user.id)
      .then((p: any) => {
        const lvl = Number(p?.badge_level || p?.total_tests_passed || 0);
        setBadgeLevel(Number.isFinite(lvl) ? Math.max(0, Math.min(16, lvl)) : 0);
      })
      .catch(() => setBadgeLevel(0));
  }, [user?.id]);

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Certificates" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerCard}>
            <Text style={styles.title}>Your Certificates</Text>
            <Text style={styles.text}>Earn 1 badge per test passed. All 16 badges are shown below.</Text>
            <Text style={styles.text}>Locked badges will unlock as you keep leveling up.</Text>
          </View>

          <View style={styles.grid}>
            {badges.map((b) => {
              const unlocked = badgeLevel >= b.level;
              return (
                <View
                  key={b.level}
                  style={[
                    styles.badgeCard,
                    unlocked ? styles.badgeCardUnlocked : styles.badgeCardLocked,
                  ]}
                >
                  <View style={[styles.badgeIconWrap, unlocked ? styles.badgeIconWrapUnlocked : styles.badgeIconWrapLocked]}>
                    <MaterialIcons
                      name={unlocked ? (b.icon as any) : 'lock-outline'}
                      size={22}
                      color={unlocked ? colors.white : colors.textMuted}
                    />
                  </View>

                  <Text style={styles.badgeLevel}>Level {b.level}</Text>
                  <Text style={[styles.badgeTitle, !unlocked && { color: colors.textMuted }]} numberOfLines={2}>
                    {b.title}
                  </Text>

                  <Text style={[styles.badgeStatus, unlocked ? styles.badgeStatusUnlocked : styles.badgeStatusLocked]}>
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Certificates">{content}</StudentWebShell> : content;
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
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  badgeCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
  },
  badgeCardUnlocked: {
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
  },
  badgeCardLocked: {
    borderColor: colors.border,
    opacity: 0.82,
  },
  badgeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  badgeIconWrapUnlocked: {
    backgroundColor: colors.primary,
  },
  badgeIconWrapLocked: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeLevel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: 4,
  },
  badgeTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    minHeight: 40,
  },
  badgeStatus: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  badgeStatusUnlocked: {
    color: colors.success,
  },
  badgeStatusLocked: {
    color: colors.textMuted,
  },
});
