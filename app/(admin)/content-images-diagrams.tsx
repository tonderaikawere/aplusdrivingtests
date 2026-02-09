import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { deleteImageDiagram, getImagesDiagrams, upsertImageDiagram } from '@/services/database';
import { ImageDiagram } from '@/types';
import { builtinAssetNames, toBuiltinAssetUrl } from '@/constants/builtinAssets';
import { Image } from 'expo-image';
import { resolveBuiltinAsset } from '@/constants/builtinAssets';

export default function AdminContentImagesDiagramsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const scrollRef = useRef<ScrollView | null>(null);

  const [items, setItems] = useState<ImageDiagram[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showBuiltinPicker, setShowBuiltinPicker] = useState(false);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setImageUrl('');
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await getImagesDiagrams();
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

  const startEdit = (t: ImageDiagram) => {
    setIsCreating(false);
    setEditingId(t.id);
    setTitle(t.title || '');
    setDescription(t.description || '');
    setCategory(t.category || '');
    setImageUrl(t.image_url || '');
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const cancel = () => {
    setIsCreating(false);
    setEditingId(null);
    resetForm();
    setShowBuiltinPicker(false);
    scrollRef.current?.scrollTo?.({ y: 0, animated: true } as any);
  };

  const canSubmit = useMemo(() => {
    return title.trim().length > 0 && imageUrl.trim().length > 0;
  }, [title, imageUrl]);

  const previewSource = useMemo(() => {
    const url = String(imageUrl || '').trim();
    if (!url) return null;
    if (url.startsWith('asset://builtin/')) return resolveBuiltinAsset(url);
    if (url.startsWith('http://') || url.startsWith('https://')) return { uri: url };
    return null;
  }, [imageUrl]);

  const submit = async () => {
    if (!canSubmit) return;
    try {
      await upsertImageDiagram({
        id: editingId || undefined,
        title: title.trim(),
        image_url: imageUrl.trim(),
        description: description.trim() || undefined,
        category: category.trim() || undefined,
      });
      cancel();
      await load();
    } catch (e: any) {
      const msg = e?.message || 'Could not save item';
      if (isWeb && typeof window !== 'undefined') window.alert(msg);
      else Alert.alert('Failed', msg);
    }
  };

  const confirmDelete = (t: ImageDiagram) => {
    if (isWeb) {
      const ok = typeof window !== 'undefined' ? window.confirm(`Delete item?\n\n${t.title}`) : true;
      if (!ok) return;
      deleteImageDiagram(t.id)
        .then(load)
        .catch((e: any) => {
          const msg = e?.message || 'Could not delete item';
          if (typeof window !== 'undefined') window.alert(msg);
        });
      return;
    }

    Alert.alert('Delete item?', t.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteImageDiagram(t.id);
            await load();
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete item');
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
          <Appbar.Content title="Images & Diagrams" />
          <Appbar.Action icon="plus" onPress={startCreate as any} />
        </Appbar.Header>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isWeb && !(isCreating || editingId) && (
          <View style={{ marginBottom: spacing.lg }}>
            <Button title="Add image/diagram" onPress={startCreate} />
          </View>
        )}
        {(isCreating || editingId) && (
          <View style={styles.card}>
            <Text style={styles.title}>{isCreating ? 'Create item' : 'Edit item'}</Text>
            <Input label="Title" placeholder="Enter title" value={title} onChangeText={setTitle} />
            <Input label="Image URL" placeholder="https://..." value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" />

            {!!previewSource && (
              <View style={styles.previewWrap}>
                <Image source={previewSource as any} style={styles.previewImage} contentFit="contain" />
              </View>
            )}

            <View style={styles.row}>
              <Button title="Pick built-in image" variant="outline" onPress={() => setShowBuiltinPicker(true)} />
              {!!imageUrl && <Button title="Clear" variant="outline" onPress={() => setImageUrl('')} />}
            </View>

            {showBuiltinPicker && (
              <View style={styles.assetPicker}>
                <View style={[styles.row, { marginTop: 0 }]}>
                  <Text style={styles.assetTitle}>Built-in images</Text>
                  <View style={{ flex: 1 }} />
                  <Button title="Close" variant="outline" onPress={() => setShowBuiltinPicker(false)} />
                </View>
                <Text style={styles.assetHint}>These are bundled with the app. They will be saved as asset:// URLs in Firestore.</Text>
                <ScrollView style={{ maxHeight: 260 }}>
                  {builtinAssetNames.map((name) => (
                    <Pressable
                      key={name}
                      onPress={() => {
                        setImageUrl(toBuiltinAssetUrl(name));
                        setShowBuiltinPicker(false);
                      }}
                      style={({ pressed }) => [styles.assetRow, pressed && { opacity: 0.85 }]}
                    >
                      <View style={styles.assetRowThumbWrap}>
                        <Image source={resolveBuiltinAsset(toBuiltinAssetUrl(name)) as any} style={styles.assetRowThumb} contentFit="cover" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.assetRowTitle}>{name}</Text>
                        <Text style={styles.assetRowMeta} numberOfLines={1}>
                          {toBuiltinAssetUrl(name)}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            <Input label="Category (optional)" placeholder="category" value={category} onChangeText={setCategory} autoCapitalize="none" />
            <Input label="Description (optional)" placeholder="Description" value={description} onChangeText={setDescription} multiline style={{ minHeight: 120, textAlignVertical: 'top' as any }} />

            <View style={styles.row}>
              <Button title="Cancel" variant="outline" onPress={cancel} />
              <Button title="Save" onPress={submit} disabled={!canSubmit} />
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All items</Text>
          <Text style={styles.sectionSubtitle}>{loading ? 'Loading…' : `${items.length} items`}</Text>
        </View>

        {items.map((t) => (
          <Pressable key={t.id} style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]} onPress={() => startEdit(t)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{t.title}</Text>
              <Text style={styles.itemMeta}>{t.category ? `${t.category} • ` : ''}{t.image_url}</Text>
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

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Images & Diagrams">{body}</AdminWebShell> : body}</Screen>;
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
  assetPicker: {
    marginTop: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  assetTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  assetHint: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
  },
  assetRowThumbWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  assetRowThumb: {
    width: '100%',
    height: '100%',
  },
  assetRowTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  assetRowMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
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
    height: 200,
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
