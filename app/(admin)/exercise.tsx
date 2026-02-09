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
import { BundledImagePickerModal } from '@/components/ui/BundledImagePickerModal';
import { resolveBundledImage } from '@/constants/bundledImages';
import { Image } from 'expo-image';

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
  const [exerciseImageUrl, setExerciseImageUrl] = useState<string | null>(null);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);

  const [exerciseImagePickerOpen, setExerciseImagePickerOpen] = useState(false);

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
    setExerciseImageUrl(null);
  };

  const startEditExercise = (e: Exercise) => {
    setEditingExerciseId(e.id);
    setExerciseTitle(e.title || '');
    setExerciseDescription(e.description || '');
    setExerciseImageUrl(e.image_url || null);
  };

  const saveExercise = async () => {
    if (!exerciseTitle.trim()) {
      Alert.alert('Missing title', 'Enter an exercise title');
      return;
    }
    try {
      await upsertExercise({
        id: editingExerciseId || undefined,
        title: exerciseTitle.trim(),
        description: exerciseDescription.trim() || undefined,
        image_url: exerciseImageUrl || undefined,
      });
      await loadExercises();
      startCreateExercise();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not save exercise');
    }
  };

  const confirmDeleteExercise = (e: Exercise) => {
    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete exercise?\n\n${e.title || ''}`) : false;
      if (!ok) return;
      (async () => {
        try {
          await deleteExercise(e.id);
          await loadExercises();
        } catch (err: any) {
          Alert.alert('Failed', err?.message || 'Could not delete exercise');
        }
      })();
      return;
    }

    Alert.alert('Delete exercise?', e.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteExercise(e.id);
            await loadExercises();
          } catch (err: any) {
            Alert.alert('Failed', err?.message || 'Could not delete exercise');
          }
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
    try {
      await upsertLesson({
        id: editingLessonId || undefined,
        exercise_id: selectedExerciseId,
        title: lessonTitle.trim(),
        content: lessonContent,
      });
      await loadLessons(selectedExerciseId);
      startCreateLesson();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not save lesson');
    }
  };

  const confirmDeleteLesson = (l: Lesson) => {
    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete lesson?\n\n${l.title || ''}`) : false;
      if (!ok) return;
      (async () => {
        try {
          await deleteLesson(l.id);
          if (selectedExerciseId) await loadLessons(selectedExerciseId);
        } catch (err: any) {
          Alert.alert('Failed', err?.message || 'Could not delete lesson');
        }
      })();
      return;
    }

    Alert.alert('Delete lesson?', l.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLesson(l.id);
            if (selectedExerciseId) await loadLessons(selectedExerciseId);
          } catch (err: any) {
            Alert.alert('Failed', err?.message || 'Could not delete lesson');
          }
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

        <Text style={styles.label}>Exercise image</Text>
        {exerciseImageUrl ? (
          <View style={styles.imagePreviewWrap}>
            <Image
              source={resolveBundledImage(exerciseImageUrl) || { uri: exerciseImageUrl }}
              style={styles.imagePreview}
              contentFit="cover"
            />
          </View>
        ) : (
          <Text style={styles.muted}>No image selected</Text>
        )}

        <View style={styles.row}>
          <Button
            title={exerciseImageUrl ? 'Change image' : 'Add image'}
            variant="outline"
            onPress={() => setExerciseImagePickerOpen(true)}
          />
          {exerciseImageUrl ? (
            <Button title="Remove" variant="outline" onPress={() => setExerciseImageUrl(null)} />
          ) : (
            <View style={{ flex: 1 }} />
          )}
        </View>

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
              <View key={l.id} style={styles.lessonItem}>
                <Pressable
                  onPress={() => startEditLesson(l)}
                  style={({ pressed }) => [{ flex: 1, minWidth: 0 }, pressed && { opacity: 0.9 }]}
                >
                  <Text style={styles.itemTitle} numberOfLines={1}>{l.title}</Text>
                  <Text style={styles.itemMeta} numberOfLines={2}>{(l.content || '').trim() ? l.content : 'No content'}</Text>
                </Pressable>

                <Pressable
                  onPress={() => confirmDeleteLesson(l)}
                  style={({ pressed }) => [styles.smallBtn, styles.smallBtnDanger, pressed && { opacity: 0.9 }]}
                >
                  <Text style={[styles.smallBtnText, styles.smallBtnTextDanger]}>Delete</Text>
                </Pressable>
              </View>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="Exercise" hideSearch>{content}</AdminWebShell> : content}

      <BundledImagePickerModal
        visible={exerciseImagePickerOpen}
        onClose={() => setExerciseImagePickerOpen(false)}
        value={exerciseImageUrl}
        onSelect={(url) => {
          setExerciseImageUrl(url);
          setExerciseImagePickerOpen(false);
        }}
        title="Select exercise image"
      />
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
  imagePreviewWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: spacing.md,
  },
  imagePreview: {
    width: '100%',
    height: 160,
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
