import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View, FlatList, Platform } from 'react-native';
import { Image } from 'expo-image';
import { colors, spacing, typography } from '@/constants/theme';
import { bundledImagePaths, resolveBundledImage, toBundledImageUrl } from '@/constants/bundledImages';

export function BundledImagePickerModal({
  visible,
  onClose,
  value,
  onSelect,
  title = 'Select image',
}: {
  visible: boolean;
  onClose: () => void;
  value?: string | null;
  onSelect: (url: string) => void;
  title?: string;
}) {
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bundledImagePaths;
    return bundledImagePaths.filter((p) => p.toLowerCase().includes(q));
  }, [query]);

  const selectedPath = useMemo(() => {
    if (!value) return null;
    if (value.startsWith('asset://images/')) return value.replace('asset://images/', '');
    return value;
  }, [value]);

  const selectedSource = selectedPath ? resolveBundledImage(selectedPath) : null;

  const numColumns = Platform.OS === 'web' ? 4 : 3;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.85 }]}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search images"
            placeholderTextColor={colors.textMuted}
            style={styles.search}
          />

          <View style={styles.previewWrap}>
            {selectedSource ? (
              <>
                <Image source={selectedSource} style={styles.previewImage} contentFit="contain" />
                {!!selectedPath && (
                  <Text style={styles.previewPath} numberOfLines={1}>
                    {selectedPath}
                  </Text>
                )}
              </>
            ) : (
              <Text style={styles.previewHint}>Select an image to preview</Text>
            )}
          </View>

          <FlatList
            data={items}
            key={numColumns}
            numColumns={numColumns}
            keyExtractor={(p) => p}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => {
              const src = resolveBundledImage(item);
              const active = item === selectedPath;
              return (
                <Pressable
                  onPress={() => onSelect(toBundledImageUrl(item))}
                  style={({ pressed }) => [styles.cell, active && styles.cellActive, pressed && { opacity: 0.9 }]}
                >
                  {src ? <Image source={src} style={styles.thumb} contentFit="cover" /> : <View style={styles.thumb} />}
                  <Text style={styles.caption} numberOfLines={1}>
                    {item}
                  </Text>
                </Pressable>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: spacing.lg,
    justifyContent: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 1200,
    maxHeight: '90%',
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  closeBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  closeText: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
  },
  search: {
    margin: spacing.lg,
    marginBottom: spacing.md,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  previewWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  previewImage: {
    width: '100%',
    height: 280,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewHint: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    paddingVertical: spacing.xs,
  },
  previewPath: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
  },
  grid: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  cell: {
    flex: 1,
    margin: spacing.xs,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    padding: spacing.sm,
    minWidth: 0,
  },
  cellActive: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  thumb: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  caption: {
    marginTop: spacing.xs,
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
});
