import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { getAllStudySessions, getAllTestAttempts, getAllVideoSessions, getStudyMaterials, getTests, getVideoTutorials } from '@/services/database';
import { authService } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';
import { StudyMaterial, Test, User, VideoTutorial } from '@/types';
import { useFocusEffect } from '@react-navigation/native';

export default function AdminReportsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';

  const [tab, setTab] = useState<'attempts' | 'sessions' | 'videos' | 'leaderboard'>('attempts');
  const [attempts, setAttempts] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [videoSessions, setVideoSessions] = useState<any[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [tutorials, setTutorials] = useState<VideoTutorial[]>([]);

  const load = async () => {
    const [a, s, vs, u, m, t, tut] = await Promise.all([
      getAllTestAttempts(),
      getAllStudySessions(),
      getAllVideoSessions(),
      (authService as any).adminListUsers(),
      getStudyMaterials('all' as any),
      getTests(),
      getVideoTutorials(),
    ]);

    setAttempts(a);
    setSessions(s);
    setVideoSessions(vs);
    setUsers((u as any) as User[]);
    setMaterials(m);
    setTests(t as any);
    setTutorials(tut);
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

  const userById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);
  const materialById = useMemo(() => Object.fromEntries(materials.map((m) => [m.id, m])), [materials]);
  const testById = useMemo(() => Object.fromEntries(tests.map((t) => [t.id, t])), [tests]);
  const tutorialById = useMemo(() => Object.fromEntries(tutorials.map((t) => [t.id, t])), [tutorials]);

  const leaderboard = useMemo(() => {
    const students = users.filter((u) => u.role === 'student');

    const avgScoreByStudent: Record<string, number> = {};
    const attemptsCountByStudent: Record<string, number> = {};
    for (const a of attempts) {
      const sid = a.student_id;
      if (!sid) continue;
      attemptsCountByStudent[sid] = (attemptsCountByStudent[sid] || 0) + 1;
      avgScoreByStudent[sid] = (avgScoreByStudent[sid] || 0) + (Number(a.score) || 0);
    }
    for (const sid of Object.keys(avgScoreByStudent)) {
      const count = attemptsCountByStudent[sid] || 1;
      avgScoreByStudent[sid] = avgScoreByStudent[sid] / count;
    }

    const studySecondsByStudent: Record<string, number> = {};
    for (const s of sessions) {
      const sid = s.student_id;
      if (!sid) continue;
      studySecondsByStudent[sid] = (studySecondsByStudent[sid] || 0) + (typeof s.duration_seconds === 'number' ? s.duration_seconds : 0);
    }
    for (const a of attempts) {
      const sid = a.student_id;
      if (!sid) continue;
      studySecondsByStudent[sid] = (studySecondsByStudent[sid] || 0) + (typeof a.time_taken === 'number' ? a.time_taken : 0);
    }

    for (const v of videoSessions) {
      const sid = v.student_id;
      if (!sid) continue;
      studySecondsByStudent[sid] = (studySecondsByStudent[sid] || 0) + (typeof v.duration_seconds === 'number' ? v.duration_seconds : 0);
    }

    return students
      .map((u) => ({
        id: u.id,
        name: u.full_name || u.username || u.email,
        email: u.email,
        avgScore: avgScoreByStudent[u.id] || 0,
        attempts: attemptsCountByStudent[u.id] || 0,
        studyHours: (studySecondsByStudent[u.id] || 0) / 3600,
      }))
      .sort((a, b) => b.avgScore - a.avgScore);
  }, [users, attempts, sessions, videoSessions]);

  const tabOptions = [
    { id: 'attempts', label: 'Attempts' },
    { id: 'sessions', label: 'Study' },
    { id: 'videos', label: 'Videos' },
    { id: 'leaderboard', label: 'Leaderboard' },
  ] as const;

  const content = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Reports" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.tabsRow}>
          {tabOptions.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              style={({ pressed }) => [
                styles.tabChip,
                tab === t.id && styles.tabChipActive,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'attempts' && (
          <View style={styles.card}>
            <Text style={styles.title}>All Test Attempts</Text>
            <Text style={styles.text}>{attempts.length} attempts</Text>
            <View style={{ height: spacing.md }} />
            {attempts.slice(0, 50).map((a) => (
              <View key={a.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{testById[a.test_id]?.title || a.test_id}</Text>
                <Text style={styles.itemMeta}>
                  Student: {userById[a.student_id]?.email || a.student_id} • Score: {a.score}% • Passed: {a.passed ? 'Yes' : 'No'}
                </Text>
                <Text style={styles.itemMeta}>
                  Time: {typeof a.time_taken === 'number' ? `${Math.round(a.time_taken / 60)} min` : '-'} • Completed: {a.completed_at ? new Date(a.completed_at).toLocaleString() : '-'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'sessions' && (
          <View style={styles.card}>
            <Text style={styles.title}>All Study Sessions</Text>
            <Text style={styles.text}>{sessions.length} sessions</Text>
            <View style={{ height: spacing.md }} />
            {sessions.slice(0, 50).map((s) => (
              <View key={s.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{materialById[s.material_id]?.title || s.material_id}</Text>
                <Text style={styles.itemMeta}>Student: {userById[s.student_id]?.email || s.student_id}</Text>
                <Text style={styles.itemMeta}>
                  Duration: {Math.round((s.duration_seconds || 0) / 60)} min • Ended: {s.ended_at ? new Date(s.ended_at).toLocaleString() : '-'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'videos' && (
          <View style={styles.card}>
            <Text style={styles.title}>All Video Sessions</Text>
            <Text style={styles.text}>{videoSessions.length} sessions</Text>
            <View style={{ height: spacing.md }} />
            {videoSessions.slice(0, 50).map((s) => (
              <View key={s.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{tutorialById[s.tutorial_id]?.title || s.tutorial_id}</Text>
                <Text style={styles.itemMeta}>Student: {userById[s.student_id]?.email || s.student_id}</Text>
                <Text style={styles.itemMeta}>
                  Duration: {Math.round((s.duration_seconds || 0) / 60)} min • Ended: {s.ended_at ? new Date(s.ended_at).toLocaleString() : '-'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'leaderboard' && (
          <View style={styles.card}>
            <Text style={styles.title}>Top Students</Text>
            <Text style={styles.text}>Ranked by average score</Text>
            <View style={{ height: spacing.md }} />
            {leaderboard.slice(0, 30).map((s, idx) => (
              <View key={s.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{idx + 1}. {s.name}</Text>
                <Text style={styles.itemMeta}>{s.email}</Text>
                <Text style={styles.itemMeta}>Avg score: {Math.round(s.avgScore)}% • Attempts: {s.attempts} • Study: {s.studyHours.toFixed(1)}h</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Reports">{content}</AdminWebShell> : content}</Screen>;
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
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  tabChip: {
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  tabChipActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.white,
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
  itemCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  itemTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
