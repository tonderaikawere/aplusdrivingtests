import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { getExercises, getLessonsByExercise } from '@/services/database';
import type { Exercise, Lesson } from '@/types';

export default function StudentExerciseScreen() {
  const { isDashboard } = useResponsive();
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [error, setError] = useState<string | null>(null);

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) || null,
    [exercises, selectedExerciseId]
  );

  const loadExercises = async () => {
    setLoading(true);
    try {
      setError(null);
      const ex = await getExercises();
      setExercises(ex);
      if (!selectedExerciseId && ex.length) setSelectedExerciseId(ex[0].id);
      if (selectedExerciseId && !ex.some((e) => e.id === selectedExerciseId)) {
        setSelectedExerciseId(ex[0]?.id || null);
      }
    } catch (e: any) {
      setExercises([]);
      setSelectedExerciseId(null);
      setLessons([]);
      setError(e?.message ? String(e.message) : 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  const loadLessons = async (exerciseId: string) => {
    try {
      setError(null);
      const ls = await getLessonsByExercise(exerciseId);
      setLessons(ls);
    } catch (e: any) {
      setLessons([]);
      setError(e?.message ? String(e.message) : 'Failed to load lessons');
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    if (!selectedExerciseId) {
      setLessons([]);
      return;
    }
    loadLessons(selectedExerciseId);
  }, [selectedExerciseId]);

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.title}>Exercises</Text>
          <Text style={styles.subtitle}>Lessons and practice tasks</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.refreshBtn, pressed && { opacity: 0.85 }]} onPress={loadExercises}>
          <Text style={styles.refreshBtnText}>{loading ? 'Loading…' : 'Refresh'}</Text>
        </Pressable>
      </View>

      {!!error && (
        <View style={styles.errorCard}>
          <MaterialIcons name="error-outline" size={20} color={colors.error} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.errorTitle}>Can’t load exercises</Text>
            <Text style={styles.errorText} numberOfLines={4}>{error}</Text>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>All exercises</Text>
        {exercises.length === 0 && !loading && <Text style={styles.muted}>No exercises available yet</Text>}

        {exercises.map((e) => {
          const active = e.id === selectedExerciseId;
          return (
            <Pressable
              key={e.id}
              onPress={() => setSelectedExerciseId(e.id)}
              style={({ pressed }) => [styles.listItem, active && styles.listItemActive, pressed && { opacity: 0.9 }]}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.itemTitle} numberOfLines={1}>{e.title}</Text>
                {!!e.description && <Text style={styles.itemMeta} numberOfLines={2}>{e.description}</Text>}
              </View>
              <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Lessons {selectedExercise ? `• ${selectedExercise.title}` : ''}</Text>
        {!selectedExercise && <Text style={styles.muted}>Select an exercise to view lessons.</Text>}

        {!!selectedExercise && lessons.length === 0 && !loading && (
          <Text style={styles.muted}>No lessons available yet</Text>
        )}

        {!!selectedExercise && lessons.map((l) => (
          <View key={l.id} style={styles.lessonItem}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.itemTitle} numberOfLines={1}>{l.title}</Text>
              <Text style={styles.itemMeta} numberOfLines={3}>{(l.content || '').trim() ? l.content : 'No content'}</Text>
            </View>
          </View>
        ))}
      </View>

      {Platform.OS !== 'web' && <View style={{ height: spacing.xxl }} />}
    </ScrollView>
  );

  return (
    <Screen>
      {isDashboard ? <StudentWebShell title="Exercises">{content}</StudentWebShell> : content}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  refreshBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    backgroundColor: `${colors.primary}12`,
    borderWidth: 1,
    borderColor: `${colors.primary}22`,
  },
  refreshBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  muted: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: spacing.sm,
  },
  listItemActive: {
    borderColor: `${colors.primary}55`,
    backgroundColor: `${colors.primary}0D`,
  },
  lessonItem: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: spacing.sm,
  },
  itemTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  itemMeta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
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
});
