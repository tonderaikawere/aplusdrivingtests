import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useResponsive } from '@/components/useResponsive';
import { deleteExercise, deleteLesson, getExercises, getLessonsByExercise, upsertExercise, upsertLesson } from '@/services/database';
import type { Exercise, Lesson } from '@/types';

export default function AdminExerciseScreen() {
  const { isDashboard } = useResponsive();
  const isWebDesktop = Platform.OS === 'web' && isDashboard;

  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) || null,
    [exercises, selectedExerciseId]
  );

  const [exerciseTitle, setExerciseTitle] = useState('');
  const [exerciseDescription, setExerciseDescription] = useState('');
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);

  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);

  const loadExercises = async () => {
    setLoading(true);
    try {
      const ex = await getExercises();
      setExercises(ex);
      if (!selectedExerciseId && ex.length) setSelectedExerciseId(ex[0].id);
      if (selectedExerciseId && !ex.some((e) => e.id === selectedExerciseId)) {
        setSelectedExerciseId(ex[0]?.id || null);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadLessons = async (exerciseId: string) => {
    const ls = await getLessonsByExercise(exerciseId);
    setLessons(ls);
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

  const startCreateExercise = () => {
    setEditingExerciseId(null);
    setExerciseTitle('');
    setExerciseDescription('');
  };

  const startEditExercise = (e: Exercise) => {
    setEditingExerciseId(e.id);
    setExerciseTitle(e.title || '');
    setExerciseDescription(e.description || '');
  };

  const saveExercise = async () => {
    if (!exerciseTitle.trim()) {
      Alert.alert('Missing title', 'Enter an exercise title');
      return;
    }
    await upsertExercise({
      id: editingExerciseId || undefined,
      title: exerciseTitle.trim(),
      description: exerciseDescription.trim() || undefined,
    });
    await loadExercises();
    startCreateExercise();
  };

  const confirmDeleteExercise = (e: Exercise) => {
    Alert.alert('Delete exercise?', e.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteExercise(e.id);
          await loadExercises();
        },
      },
    ]);
  };

  const startCreateLesson = () => {
    setEditingLessonId(null);
    setLessonTitle('');
    setLessonContent('');
  };

  const startEditLesson = (l: Lesson) => {
    setEditingLessonId(l.id);
    setLessonTitle(l.title || '');
    setLessonContent(l.content || '');
  };

  const saveLesson = async () => {
    if (!selectedExerciseId) {
      Alert.alert('Select an exercise', 'Pick an exercise first');
      return;
    }
    if (!lessonTitle.trim()) {
      Alert.alert('Missing title', 'Enter a lesson title');
      return;
    }
    await upsertLesson({
      id: editingLessonId || undefined,
      exercise_id: selectedExerciseId,
      title: lessonTitle.trim(),
      content: lessonContent,
    });
    await loadLessons(selectedExerciseId);
    startCreateLesson();
  };

  const confirmDeleteLesson = (l: Lesson) => {
    Alert.alert('Delete lesson?', l.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteLesson(l.id);
          if (selectedExerciseId) await loadLessons(selectedExerciseId);
        },
      },
    ]);
  };

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Exercises</Text>
          <Text style={styles.subtitle}>Create and manage exercises and lessons</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.85 }]} onPress={loadExercises}>
          <Text style={styles.ghostBtnText}>{loading ? 'Loading…' : 'Refresh'}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{editingExerciseId ? 'Edit exercise' : 'Create exercise'}</Text>
        <Input label="Title" placeholder="e.g. Hill Start" value={exerciseTitle} onChangeText={setExerciseTitle} />
        <Input label="Description" placeholder="Optional" value={exerciseDescription} onChangeText={setExerciseDescription} />
        <View style={styles.row}>
          <Button title="Clear" variant="outline" onPress={startCreateExercise} />
          <Button title="Save" onPress={saveExercise} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>All exercises</Text>
        {exercises.length === 0 && <Text style={styles.muted}>No exercises yet</Text>}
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
              <Pressable
                onPress={(ev: any) => {
                  ev?.stopPropagation?.();
                  startEditExercise(e);
                }}
                onPressIn={(ev: any) => ev?.stopPropagation?.()}
                style={styles.smallBtn}
              >
                <Text style={styles.smallBtnText}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={(ev: any) => {
                  ev?.stopPropagation?.();
                  confirmDeleteExercise(e);
                }}
                onPressIn={(ev: any) => ev?.stopPropagation?.()}
                style={[styles.smallBtn, styles.smallBtnDanger]}
              >
                <Text style={[styles.smallBtnText, styles.smallBtnTextDanger]}>Delete</Text>
              </Pressable>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Lessons {selectedExercise ? `• ${selectedExercise.title}` : ''}</Text>
        {!selectedExercise && <Text style={styles.muted}>Select an exercise to manage lessons.</Text>}

        {!!selectedExercise && (
          <>
            <Input label="Lesson title" placeholder="e.g. Clutch control" value={lessonTitle} onChangeText={setLessonTitle} />
            <View style={{ height: spacing.sm }} />
            <Text style={styles.label}>Lesson content</Text>
            <View style={styles.textAreaWrap}>
              <Text
                style={styles.textArea}
                suppressHighlighting
              >
                {lessonContent}
              </Text>
            </View>
            <Input
              label="Edit content"
              placeholder="Type lesson content here"
              value={lessonContent}
              onChangeText={setLessonContent}
              multiline
            />
            <View style={styles.row}>
              <Button title="Clear" variant="outline" onPress={startCreateLesson} />
              <Button title={editingLessonId ? 'Save lesson' : 'Add lesson'} onPress={saveLesson} />
            </View>

            <View style={{ height: spacing.md }} />
            {lessons.length === 0 && <Text style={styles.muted}>No lessons yet</Text>}
            {lessons.map((l) => (
              <Pressable key={l.id} style={({ pressed }) => [styles.lessonItem, pressed && { opacity: 0.9 }]} onPress={() => startEditLesson(l)}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>{l.title}</Text>
                  <Text style={styles.itemMeta} numberOfLines={2}>{(l.content || '').trim() ? l.content : 'No content'}</Text>
                </View>
                <Pressable onPress={() => confirmDeleteLesson(l)} style={[styles.smallBtn, styles.smallBtnDanger]}>
                  <Text style={[styles.smallBtnText, styles.smallBtnTextDanger]}>Delete</Text>
                </Pressable>
              </Pressable>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="Exercise" hideSearch>{content}</AdminWebShell> : content}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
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
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.md,
    flexWrap: 'wrap',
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
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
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
  smallBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  smallBtnDanger: {
    borderColor: `${colors.error}55`,
    backgroundColor: `${colors.error}10`,
  },
  smallBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  smallBtnTextDanger: {
    color: colors.error,
  },
  ghostBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    backgroundColor: `${colors.primary}12`,
    borderWidth: 1,
    borderColor: `${colors.primary}22`,
  },
  ghostBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  textAreaWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  textArea: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
});
