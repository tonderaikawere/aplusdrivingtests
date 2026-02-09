import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BundledImagePickerModal } from '@/components/ui/BundledImagePickerModal';
import { colors, spacing, typography } from '@/constants/theme';
import { deleteTest, getTestById, getTests, upsertTest } from '@/services/database';
import { ImageDiagram, Question, Test } from '@/types';
import { Image } from 'expo-image';
import testImages from '@/constants/testImages';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';
import { resolveBundledImage } from '@/constants/bundledImages';

const emptyQuestion = (): Question => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  question_text: '',
  options: ['', '', ''],
  correct_answer: 0,
  image_url: '',
  explanation: '',
});

export default function AdminContentPracticeTestsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const scrollRef = useRef<ScrollView | null>(null);

  const levelTitle = (n: number) => {
    if (n === 16) return 'Level 16 - Grand Master Driver Badge';
    return `Level ${n}`;
  };

  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Test['category']>('vid_questions');
  const [orderIndex, setOrderIndex] = useState('0');
  const [passingScore, setPassingScore] = useState('75');
  const [timeLimit, setTimeLimit] = useState('');
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [correctDraft, setCorrectDraft] = useState<Record<string, string>>({});

  const [assetPickerForQuestionId, setAssetPickerForQuestionId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('vid_questions');
    setOrderIndex('0');
    setPassingScore('75');
    setTimeLimit('');
    setQuestions([emptyQuestion()]);
    setCorrectDraft({});
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await getTests();
      setTests(data);
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not load tests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    resetForm();

    const maxOrder = (tests || []).reduce((m: number, t: any) => Math.max(m, Number(t?.order_index) || 0), 0);
    const nextOrder = Number.isFinite(maxOrder) ? maxOrder + 1 : (tests?.length || 0);
    const nextLevel = Math.max(1, Math.min(16, nextOrder + 1));

    setTitle(levelTitle(nextLevel));
    setOrderIndex(String(nextOrder));
    setPassingScore('80');
    setTimeLimit('15');
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const startEdit = (t: Test) => {
    setEditingId(t.id);
    setIsCreating(false);
    setTitle(t.title || '');
    setDescription(t.description || '');
    setCategory((t.category as any) || 'vid_questions');
    setOrderIndex(String(t.order_index ?? 0));
    setPassingScore(String(t.passing_score ?? 75));
    setTimeLimit(t.time_limit ? String(t.time_limit) : '');
    const qs = Array.isArray((t as any).questions) && (t as any).questions.length ? ((t as any).questions as any[]) : [emptyQuestion()];
    setQuestions(qs as any);
    setCorrectDraft(() => {
      const letters = ['A', 'B', 'C'];
      const next: Record<string, string> = {};
      for (const q of qs) {
        const idx = Math.max(0, Math.min(2, Number((q as any)?.correct_answer) || 0));
        if ((q as any)?.id) next[String((q as any).id)] = letters[idx] || 'A';
      }
      return next;
    });
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const cancel = () => {
    setIsCreating(false);
    setEditingId(null);
    resetForm();
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const canSubmit = useMemo(() => {
    if (!(title.trim().length > 0 && description.trim().length > 0)) return false;
    if (!Array.isArray(questions) || questions.length === 0) return false;
    for (const q of questions) {
      if (!String(q.question_text || '').trim()) return false;
      const opts = Array.isArray(q.options) ? q.options : [];
      if (opts.map((o) => String(o ?? '').trim()).filter((o) => o.length > 0).length < 3) return false;

      // correct_answer is a 0-based index into the stored `options` array.
      const rawCorrect = Number(q.correct_answer);
      if (!Number.isFinite(rawCorrect) || rawCorrect < 0 || rawCorrect > 3) return false;
    }
    return true;
  }, [title, description, questions]);

  const submit = async () => {
    if (!canSubmit) return;

    const parsedOrder = Number(orderIndex);
    const pass = Number(passingScore);
    const tl = timeLimit.trim().length ? Number(timeLimit) : undefined;

    try {
      const saved = await upsertTest({
        id: editingId || undefined,
        title: title.trim(),
        description: description.trim(),
        category,
        order_index: Number.isFinite(parsedOrder) ? parsedOrder : 0,
        passing_score: Number.isFinite(pass) ? pass : 75,
        time_limit: tl,
        questions: questions.map((q) => ({
          ...q,
          options: (Array.isArray(q.options) ? q.options : []).map((o) => String(o ?? '')).slice(0, 3),
          correct_answer: Number.isFinite(Number(q.correct_answer)) ? Number(q.correct_answer) : 0,
          image_url: String((q as any).image_url || '').trim() || undefined,
          explanation: String((q as any).explanation || '').trim() || undefined,
        })),
      });

      // Verify the write actually persisted by reading back the saved document.
      const roundTrip = await getTestById(saved.id);
      const expectedFirst = Number(questions?.[0]?.correct_answer ?? 0);
      const actualFirst = Number(roundTrip?.questions?.[0]?.correct_answer ?? 0);
      if (Number.isFinite(expectedFirst) && Number.isFinite(actualFirst) && expectedFirst !== actualFirst) {
        throw new Error(`Saved but read-back mismatch (Q1 correct_answer expected ${expectedFirst} got ${actualFirst}).`);
      }

      cancel();
      await load();

      if (isWeb && typeof window !== 'undefined') {
        window.alert('Saved to Firestore');
      }
    } catch (e: any) {
      console.error('[admin][tests] upsertTest failed', e);
      const msg = e?.message || e?.code || 'Could not save test';
      if (isWeb && typeof window !== 'undefined') {
        window.alert(String(msg));
      } else {
        Alert.alert('Failed', String(msg));
      }
    }
  };

  const updateQuestion = (id: string, next: Partial<Question>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? ({ ...q, ...next } as any) : q)));
  };

  const removeQuestion = (id: string) => {
    setQuestions((prev) => {
      const next = prev.filter((q) => q.id !== id);
      return next.length ? next : [emptyQuestion()];
    });
  };

  const move = async (id: string, delta: -1 | 1) => {
    const sorted = [...tests].sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0));
    const idx = sorted.findIndex((t) => t.id === id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= sorted.length) return;

    const a = sorted[idx];
    const b = sorted[nextIdx];
    const ao = Number(a.order_index) || 0;
    const bo = Number(b.order_index) || 0;

    await upsertTest({
      id: a.id,
      title: a.title,
      description: a.description,
      category: a.category,
      passing_score: a.passing_score,
      time_limit: a.time_limit,
      test_type: a.test_type,
      is_active: a.is_active,
      questions: Array.isArray(a.questions) ? a.questions : [],
      order_index: bo,
    });
    await upsertTest({
      id: b.id,
      title: b.title,
      description: b.description,
      category: b.category,
      passing_score: b.passing_score,
      time_limit: b.time_limit,
      test_type: b.test_type,
      is_active: b.is_active,
      questions: Array.isArray(b.questions) ? b.questions : [],
      order_index: ao,
    });
    await load();
  };

  const confirmDelete = (t: any) => {
    if (isWeb) {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete test?\n\n${t.title}`) : true;
      if (!ok) return;
      deleteTest(t.id)
        .then(load)
        .catch((e: any) => {
          const msg = e?.message || 'Could not delete test';
          if (typeof window !== 'undefined') window.alert(msg);
        });
      return;
    }

    Alert.alert('Delete test?', t.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTest(t.id);
            await load();
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete test');
          }
        },
      },
    ]);
  };

  const body = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Practice Tests" />
          <Appbar.Action icon="plus" onPress={startCreate as any} />
        </Appbar.Header>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isWeb && !(isCreating || editingId) && (
          <View style={{ marginBottom: spacing.lg }}>
            <Button title="Add test" onPress={startCreate} />
          </View>
        )}
        {(isCreating || editingId) && (
          <View style={styles.card}>
            <Text style={styles.title}>{isCreating ? 'Create test' : 'Edit test'}</Text>
            {!isCreating && <Input label="Title" placeholder="Enter title" value={title} onChangeText={setTitle} />}
            <Input label="Description" placeholder="Enter description" value={description} onChangeText={setDescription} />

            {!isCreating && (
              <Input
                label="Category"
                placeholder="vid_questions"
                value={category}
                onChangeText={(v: string) => setCategory((v as any) || 'vid_questions')}
                autoCapitalize="none"
              />
            )}

            {!isCreating && <Input label="Order index" placeholder="0" value={orderIndex} onChangeText={setOrderIndex} keyboardType="numeric" />}
            {!isCreating && <Input label="Passing score (%)" placeholder="80" value={passingScore} onChangeText={setPassingScore} keyboardType="numeric" />}
            {!isCreating && (
              <Input
                label="Time limit (minutes)"
                placeholder="15"
                value={timeLimit}
                onChangeText={setTimeLimit}
                keyboardType="numeric"
              />
            )}

            <View style={{ marginTop: spacing.md }}>
              <View style={[styles.row, { marginBottom: spacing.sm }]}>
                <Text style={styles.sectionTitle}>Questions</Text>
                <View style={{ flex: 1 }} />
                <Button title="Add question" variant="outline" onPress={() => setQuestions((p) => [...p, emptyQuestion()])} />
              </View>

              {questions.map((q, idx) => (
                <View key={q.id} style={styles.questionCard}>
                  <View style={styles.row}>
                    <Text style={styles.questionTitle}>Question {idx + 1}</Text>
                    <View style={{ flex: 1 }} />
                    <Pressable onPress={() => removeQuestion(q.id)} style={styles.deleteBtnSmall}>
                      <Text style={styles.deleteText}>Remove</Text>
                    </Pressable>
                  </View>

                  <Input
                    label="Question text"
                    placeholder="Type the question"
                    value={q.question_text}
                    onChangeText={(v) => updateQuestion(q.id, { question_text: v })}
                    multiline
                    style={{ minHeight: 70, textAlignVertical: 'top' as any }}
                  />

                  <View style={styles.row}>
                    <Button
                      title={q.image_url ? 'Change image' : 'Add image'}
                      variant="outline"
                      onPress={() => setAssetPickerForQuestionId(q.id)}
                    />
                    {!!q.image_url && (
                      <Button
                        title="Remove image"
                        variant="outline"
                        onPress={() => updateQuestion(q.id, { image_url: '' })}
                      />
                    )}
                  </View>

                  {!!q.image_url && <Text style={styles.mutedText}>Selected image URL: {q.image_url}</Text>}

                  {(() => {
                    const url = String((q as any).image_url || '').trim();
                    if (!url) return null;
                    let src: any = null;
                    if (url.startsWith('asset://tests/')) src = (testImages as any)[url.replace('asset://tests/', '')];
                    else if (url.startsWith('asset://builtin/')) src = resolveBuiltinAsset(url);
                    else if (url.startsWith('asset://images/')) src = resolveBundledImage(url);
                    else if (url.startsWith('http://') || url.startsWith('https://')) src = { uri: url };
                    if (!src) return null;
                    return (
                      <View style={styles.previewWrap}>
                        <Image source={src} style={styles.previewImage} contentFit="contain" />
                      </View>
                    );
                  })()}

                  <Input
                    label="Options"
                    placeholder="Option 1"
                    value={q.options?.[0] || ''}
                    onChangeText={(v) => updateQuestion(q.id, { options: [v, q.options?.[1] || '', q.options?.[2] || ''] })}
                  />
                  <Input
                    placeholder="Option 2"
                    value={q.options?.[1] || ''}
                    onChangeText={(v) => updateQuestion(q.id, { options: [q.options?.[0] || '', v, q.options?.[2] || ''] })}
                  />
                  <Input
                    placeholder="Option 3"
                    value={q.options?.[2] || ''}
                    onChangeText={(v) => updateQuestion(q.id, { options: [q.options?.[0] || '', q.options?.[1] || '', v] })}
                  />

                  <Input
                    label="Correct answer (A-D or exact option text)"
                    placeholder="A"
                    value={(() => {
                      const letters = ['A', 'B', 'C'];
                      const n = Number(q.correct_answer);
                      const idx = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 0;
                      return correctDraft[q.id] ?? (letters[idx] || 'A');
                    })()}
                    onChangeText={(v) => {
                      const raw = String(v ?? '').trim();
                      setCorrectDraft((p) => ({ ...p, [q.id]: raw }));
                      if (!raw) {
                        updateQuestion(q.id, { correct_answer: 0 });
                        return;
                      }

                      const upper = raw.toUpperCase();
                      if (upper === 'A') return updateQuestion(q.id, { correct_answer: 0 });
                      if (upper === 'B') return updateQuestion(q.id, { correct_answer: 1 });
                      if (upper === 'C') return updateQuestion(q.id, { correct_answer: 2 });

                      const parsed = Number(raw);
                      if (Number.isFinite(parsed)) {
                        const clamped = Math.max(0, Math.min(2, parsed));
                        return updateQuestion(q.id, { correct_answer: clamped });
                      }

                      const opts = (Array.isArray(q.options) ? q.options : []).map((o) => String(o ?? '').trim());
                      const matchIdx = opts.findIndex((o) => o.length > 0 && o.toLowerCase() === raw.toLowerCase());
                      if (matchIdx >= 0) return updateQuestion(q.id, { correct_answer: matchIdx });

                      // If they typed something else, don't change the value.
                    }}
                    onBlur={() => {
                      const letters = ['A', 'B', 'C'];
                      const n = Number(q.correct_answer);
                      const idx = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 0;
                      setCorrectDraft((p) => ({ ...p, [q.id]: letters[idx] || 'A' }));
                    }}
                  />

                  <Input
                    label="Explanation (optional)"
                    placeholder="Explain why this is correct"
                    value={q.explanation || ''}
                    onChangeText={(v) => updateQuestion(q.id, { explanation: v })}
                    multiline
                    style={{ minHeight: 70, textAlignVertical: 'top' as any }}
                  />
                </View>
              ))}
            </View>

            <View style={styles.row}>
              <Button title="Cancel" variant="outline" onPress={cancel} />
              <Button title="Save" onPress={submit} disabled={!canSubmit} />
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All tests</Text>
          <Text style={styles.sectionSubtitle}>{loading ? 'Loading…' : `${tests.length} tests`}</Text>
        </View>

        {tests.map((t) => (
          <Pressable key={t.id} style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]} onPress={() => startEdit(t)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{t.title}</Text>
              <Text style={styles.itemMeta}>
                Order: {t.order_index ?? 0} • {t.test_type || (t.time_limit ? 'exam' : 'practice')} • {t.category} • 
                {t.test_questions?.[0]?.count ?? (t.questions?.length ?? 0)} questions
              </Text>
            </View>
            <View style={styles.orderBtns}>
              <Pressable
                onPress={(e: any) => {
                  e?.stopPropagation?.();
                  move(t.id, -1);
                }}
                onPressIn={(e: any) => e?.stopPropagation?.()}
                style={styles.orderBtn}
              >
                <Text style={styles.orderBtnText}>↑</Text>
              </Pressable>
              <Pressable
                onPress={(e: any) => {
                  e?.stopPropagation?.();
                  move(t.id, 1);
                }}
                onPressIn={(e: any) => e?.stopPropagation?.()}
                style={styles.orderBtn}
              >
                <Text style={styles.orderBtnText}>↓</Text>
              </Pressable>
            </View>
            <Pressable
              onPress={(e: any) => {
                e?.stopPropagation?.();
                confirmDelete(t);
              }}
              onPressIn={(e: any) => e?.stopPropagation?.()}
              style={styles.deleteBtn}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>

      <BundledImagePickerModal
        visible={!!assetPickerForQuestionId}
        onClose={() => setAssetPickerForQuestionId(null)}
        value={
          assetPickerForQuestionId
            ? (questions.find((q) => q.id === assetPickerForQuestionId)?.image_url as any)
            : null
        }
        onSelect={(url) => {
          if (assetPickerForQuestionId) {
            updateQuestion(assetPickerForQuestionId, { image_url: url });
          }
          setAssetPickerForQuestionId(null);
        }}
        title="Select question image"
      />
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Practice Tests">{body}</AdminWebShell> : body}</Screen>;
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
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
  questionCard: {
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  questionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  deleteBtnSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  mutedText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  previewWrap: {
    marginTop: spacing.sm,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  previewImage: {
    width: '100%',
    height: 180,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  sectionHeader: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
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
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  orderBtns: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginRight: spacing.sm,
  },
  orderBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderBtnText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  deleteBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  deleteText: {
    color: colors.error,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
