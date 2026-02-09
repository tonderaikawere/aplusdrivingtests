import React, { useEffect, useMemo, useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { authService } from '@/template';
import { getStudentStats } from '@/services/database';
import { Input } from '@/components/ui/Input';
import { colors, spacing, typography } from '@/constants/theme';
import { User } from '@/types';
import { useFocusEffect } from '@react-navigation/native';

export default function StudentsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';

  const [students, setStudents] = useState<User[]>([]);
  const [statsById, setStatsById] = useState<Record<string, { tests: number; avgScore: number; studyHours: number; lastActivity?: string }>>({});
  const [query, setQuery] = useState('');

  const load = async () => {
    const all = await (authService as any).adminListUsers();
    const onlyStudents = (all as any as User[]).filter((u) => u.role === 'student');
    setStudents(onlyStudents);

    const pairs = await Promise.all(
      onlyStudents.map(async (u) => {
        try {
          const stats = await getStudentStats(u.id);
          const studySeconds = (stats.studySessions || []).reduce((sum: number, s: any) => sum + (typeof s.duration_seconds === 'number' ? s.duration_seconds : 0), 0);
          return [
            u.id,
            {
              tests: stats.totalAttempts || 0,
              avgScore: stats.progress?.average_score || 0,
              studyHours: studySeconds / 3600,
              lastActivity: stats.progress?.last_study_date,
            },
          ] as const;
        } catch {
          return [u.id, { tests: 0, avgScore: 0, studyHours: 0 }] as const;
        }
      })
    );
    setStatsById(Object.fromEntries(pairs));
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
      interval = setInterval(tick, 5000);

      return () => {
        cancelled = true;
        if (interval) clearInterval(interval);
      };
    }, [])
  );

  const subtitle = useMemo(() => {
    return `${students.length} total students`;
  }, [students.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = !q
      ? students
      : students.filter((s) => {
          const hay = `${s.full_name || ''} ${s.username || ''} ${s.email || ''}`.toLowerCase();
          return hay.includes(q);
        });

    const arr = [...base];
    arr.sort((a, b) => {
      const sa = statsById[a.id];
      const sb = statsById[b.id];
      const an = (a.full_name || a.username || a.email || '').toLowerCase();
      const bn = (b.full_name || b.username || b.email || '').toLowerCase();
      return an.localeCompare(bn);
    });
    return arr;
  }, [students, query, statsById]);

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Students</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push({ pathname: '/(admin)/settings-user-management', params: { createRole: 'student' } } as any)}
        >
          <MaterialIcons name="person-add" size={24} color={colors.white} />
        </Pressable>
      </View>

      <View style={styles.filtersCard}>
        <Input label="Search" placeholder="Search students by name or email" value={query} onChangeText={setQuery} autoCapitalize="none" />
      </View>

      {filtered.map((student) => (
        <Pressable
          key={student.id}
          style={({ pressed }) => [
            styles.studentCard,
            pressed && styles.studentCardPressed,
          ]}
          onPress={() => router.push(`/(admin)/student/${student.id}` as any)}
        >
          <View style={styles.studentAvatar}>
            <Text style={styles.studentAvatarText}>
              {(student.full_name || student.username || student.email || '?').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{student.full_name || student.username || student.email}</Text>
            <Text style={styles.studentEmail}>{student.email}</Text>
            <View style={styles.studentStats}>
              <Text style={styles.studentStat}>{statsById[student.id]?.tests ?? 0} attempts</Text>
              <Text style={styles.studentStat}>•</Text>
              <Text style={styles.studentStat}>{Math.round(statsById[student.id]?.avgScore ?? 0)}% avg</Text>
              <Text style={styles.studentStat}>•</Text>
              <Text style={styles.studentStat}>{(statsById[student.id]?.studyHours ?? 0).toFixed(1)}h study</Text>
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
        </Pressable>
      ))}
    </ScrollView>
  );

  return <Screen>{isWeb ? <AdminWebShell title="Students" hideSearch>{content}</AdminWebShell> : content}</Screen>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    rowGap: spacing.md,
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
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  filtersCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  studentCardPressed: {
    opacity: 0.8,
  },
  studentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  studentAvatarText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  studentInfo: {
    flex: 1,
    minWidth: 0,
  },
  studentName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  studentEmail: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  studentStats: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  studentStat: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
});
