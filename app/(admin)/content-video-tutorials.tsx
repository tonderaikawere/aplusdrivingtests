import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { deleteVideoTutorial, getVideoTutorials, upsertVideoTutorial } from '@/services/database';
import { VideoTutorial } from '@/types';

export default function AdminContentVideoTutorialsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const scrollRef = useRef<ScrollView | null>(null);

  const [items, setItems] = useState<VideoTutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setUrl('');
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await getVideoTutorials();
      setItems(data);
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

  const startEdit = (t: VideoTutorial) => {
    setIsCreating(false);
    setEditingId(t.id);
    setTitle(t.title || '');
    setDescription(t.description || '');
    setCategory(t.category || '');
    setUrl(t.url || '');
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const cancel = () => {
    setIsCreating(false);
    setEditingId(null);
    resetForm();
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const canSubmit = useMemo(() => {
    return title.trim().length > 0 && url.trim().length > 0;
  }, [title, url]);

  const submit = async () => {
    if (!canSubmit) return;
    try {
      await upsertVideoTutorial({
        id: editingId || undefined,
        title: title.trim(),
        url: url.trim(),
        description: description.trim() || undefined,
        category: category.trim() || undefined,
      });
      cancel();
      await load();
    } catch (e: any) {
      const msg = e?.message || 'Could not save tutorial';
      if (isWeb && typeof window !== 'undefined') window.alert(msg);
      else Alert.alert('Failed', msg);
    }
  };

  const confirmDelete = (t: VideoTutorial) => {
    if (isWeb) {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete tutorial?\n\n${t.title}`) : true;
      if (!ok) return;
      deleteVideoTutorial(t.id)
        .then(load)
        .catch((e: any) => {
          const msg = e?.message || 'Could not delete tutorial';
          if (typeof window !== 'undefined') window.alert(msg);
        });
      return;
    }

    Alert.alert('Delete tutorial?', t.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteVideoTutorial(t.id);
            await load();
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete tutorial');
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
          <Appbar.Content title="Video Tutorials" />
          <Appbar.Action icon="plus" onPress={startCreate as any} />
        </Appbar.Header>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isWeb && !(isCreating || editingId) && (
          <View style={{ marginBottom: spacing.lg }}>
            <Button title="Add tutorial" onPress={startCreate} />
          </View>
        )}
        {(isCreating || editingId) && (
          <View style={styles.card}>
            <Text style={styles.title}>{isCreating ? 'Create tutorial' : 'Edit tutorial'}</Text>
            <Input label="Title" placeholder="Enter title" value={title} onChangeText={setTitle} />
            <Input label="URL" placeholder="https://..." value={url} onChangeText={setUrl} autoCapitalize="none" />
            <Input label="Category (optional)" placeholder="category" value={category} onChangeText={setCategory} autoCapitalize="none" />
            <Input label="Description (optional)" placeholder="Description" value={description} onChangeText={setDescription} multiline style={{ minHeight: 120, textAlignVertical: 'top' as any }} />

            <View style={styles.row}>
              <Button title="Cancel" variant="outline" onPress={cancel} />
              <Button title="Save" onPress={submit} disabled={!canSubmit} />
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All tutorials</Text>
          <Text style={styles.sectionSubtitle}>{loading ? 'Loading…' : `${items.length} tutorials`}</Text>
        </View>

        {items.map((t) => (
          <Pressable key={t.id} style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]} onPress={() => startEdit(t)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{t.title}</Text>
              <Text style={styles.itemMeta}>{t.category ? `${t.category} • ` : ''}{t.url}</Text>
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
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Video Tutorials">{body}</AdminWebShell> : body}</Screen>;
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
  deleteBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${colors.error}33`,
    backgroundColor: `${colors.error}10`,
  },
  deleteText: {
    fontSize: typography.sizes.xs,
    color: colors.error,
    fontWeight: typography.weights.semibold,
  },
});
