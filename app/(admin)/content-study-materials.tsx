import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors, spacing, typography } from '@/constants/theme';
import { deleteStudyMaterial, getStudyMaterials, upsertStudyMaterial } from '@/services/database';
import { StudyMaterial } from '@/types';

export default function AdminContentStudyMaterialsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const scrollRef = useRef<ScrollView | null>(null);

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<StudyMaterial['category']>('highway_code');
  const [orderIndex, setOrderIndex] = useState('0');
  const [content, setContent] = useState('');

  const resetForm = () => {
    setTitle('');
    setCategory('highway_code');
    setOrderIndex('0');
    setContent('');
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await getStudyMaterials('all' as any);
      setMaterials(data);
    } catch (e: any) {
      const msg = e?.message || 'Could not load study materials';
      if (isWeb && typeof window !== 'undefined') window.alert(msg);
      else Alert.alert('Failed', msg);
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
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const startEdit = (m: StudyMaterial) => {
    setIsCreating(false);
    setEditingId(m.id);
    setTitle(m.title);
    setCategory(m.category);
    setOrderIndex(String(m.order_index ?? 0));
    setContent(m.content);
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const cancel = () => {
    setIsCreating(false);
    setEditingId(null);
    resetForm();
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const canSubmit = useMemo(() => {
    return title.trim().length > 0 && content.trim().length > 0;
  }, [title, content]);

  const submit = async () => {
    if (!canSubmit) return;
    const parsedOrder = Number(orderIndex);
    try {
      await upsertStudyMaterial({
        id: editingId || undefined,
        title: title.trim(),
        category,
        content,
        order_index: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      });
      cancel();
      await load();
    } catch (e: any) {
      const msg = e?.message || 'Could not save study material';
      if (isWeb && typeof window !== 'undefined') window.alert(msg);
      else Alert.alert('Failed', msg);
    }
  };

  const confirmDelete = (m: StudyMaterial) => {
    if (isWeb) {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete study material?\n\n${m.title}`) : true;
      if (!ok) return;
      deleteStudyMaterial(m.id)
        .then(load)
        .catch((e: any) => {
          const msg = e?.message || 'Could not delete study material';
          if (typeof window !== 'undefined') window.alert(msg);
        });
      return;
    }

    Alert.alert('Delete study material?', m.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteStudyMaterial(m.id);
          await load();
        },
      },
    ]);
  };

  const move = async (id: string, delta: -1 | 1) => {
    const sorted = [...materials].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    const idx = sorted.findIndex((m) => m.id === id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= sorted.length) return;

    const a = sorted[idx];
    const b = sorted[nextIdx];
    const ao = a.order_index ?? 0;
    const bo = b.order_index ?? 0;

    await upsertStudyMaterial({ id: a.id, title: a.title, category: a.category, content: a.content, order_index: bo });
    await upsertStudyMaterial({ id: b.id, title: b.title, category: b.category, content: b.content, order_index: ao });
    await load();
  };

  const body = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Study Materials" />
          <Appbar.Action icon="plus" onPress={startCreate as any} />
        </Appbar.Header>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isWeb && !(isCreating || editingId) && (
          <View style={{ marginBottom: spacing.lg }}>
            <Button title="Add material" onPress={startCreate} />
          </View>
        )}
        {(isCreating || editingId) && (
          <View style={styles.card}>
            <Text style={styles.title}>{isCreating ? 'Create material' : 'Edit material'}</Text>
            <Input label="Title" placeholder="Enter title" value={title} onChangeText={setTitle} />
            <Input
              label="Category (highway_code | driving_tips | vid_questions)"
              placeholder="highway_code"
              value={category}
              onChangeText={(v) => setCategory((v as any) || 'highway_code')}
              autoCapitalize="none"
            />
            <Input label="Order index" placeholder="0" value={orderIndex} onChangeText={setOrderIndex} keyboardType="numeric" />
            <Input
              label="Content (Markdown)"
              placeholder="# Title\n\nContent..."
              value={content}
              onChangeText={setContent}
              multiline
              style={{ minHeight: 160, textAlignVertical: 'top' as any }}
            />

            <View style={styles.row}>
              <Button title="Cancel" variant="outline" onPress={cancel} />
              <Button title="Save" onPress={submit} disabled={!canSubmit} />
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All materials</Text>
          <Text style={styles.sectionSubtitle}>{loading ? 'Loading…' : `${materials.length} items`}</Text>
        </View>

        {materials.map((m) => (
          <Pressable
            key={m.id}
            style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]}
            onPress={() => startEdit(m)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{m.title}</Text>
              <Text style={styles.itemMeta}>Category: {m.category} • Order: {m.order_index ?? 0}</Text>
            </View>
            <View style={styles.orderBtns}>
              <Pressable
                onPress={(e: any) => {
                  e?.stopPropagation?.();
                  move(m.id, -1);
                }}
                onPressIn={(e: any) => e?.stopPropagation?.()}
                style={styles.orderBtn}
              >
                <Text style={styles.orderBtnText}>↑</Text>
              </Pressable>
              <Pressable
                onPress={(e: any) => {
                  e?.stopPropagation?.();
                  move(m.id, 1);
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
                confirmDelete(m);
              }}
              onPressIn={(e: any) => e?.stopPropagation?.()}
              style={styles.deleteBtn}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Study Materials">{body}</AdminWebShell> : body}</Screen>;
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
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
