import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { getImagesDiagrams, getStudyMaterials, getTests, getVideoTutorials } from '@/services/database';

export default function ContentScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';

  const [counts, setCounts] = useState({ materials: 0, tests: 0, videos: 0, images: 0 });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [materials, tests, videos, images] = await Promise.all([
          getStudyMaterials('all' as any),
          getTests(),
          getVideoTutorials(),
          getImagesDiagrams(),
        ]);
        if (!mounted) return;
        setCounts({ materials: materials.length, tests: tests.length, videos: videos.length, images: images.length });
      } catch (e: any) {
        if (!mounted) return;
        setCounts({ materials: 0, tests: 0, videos: 0, images: 0 });
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const contentTypes = useMemo(
    () => [
      { id: '1', title: 'Study Materials', count: counts.materials, icon: 'book', route: '/(admin)/content-study-materials' },
      { id: '2', title: 'Practice Tests', count: counts.tests, icon: 'assignment', route: '/(admin)/content-practice-tests' },
      { id: '3', title: 'Video Tutorials', count: counts.videos, icon: 'play-circle', route: '/(admin)/content-video-tutorials' },
      { id: '4', title: 'Images & Diagrams', count: counts.images, icon: 'image', route: '/(admin)/content-images-diagrams' },
    ],
    [counts.images, counts.materials, counts.tests, counts.videos]
  );

  const content = (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Content Management</Text>
          <Text style={styles.subtitle}>Manage all learning materials</Text>
        </View>
        <Pressable style={styles.addButton} onPress={() => router.push('/(admin)/content-study-materials' as any)}>
          <MaterialIcons name="add" size={24} color={colors.white} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {contentTypes.map((type) => (
          <Pressable
            key={type.id}
            style={({ pressed }) => [styles.contentCard, pressed && styles.contentCardPressed]}
            onPress={() => router.push(type.route as any)}
          >
            <View style={styles.contentIcon}>
              <MaterialIcons name={type.icon as any} size={32} color={colors.primary} />
            </View>
            <View style={styles.contentInfo}>
              <Text style={styles.contentTitle}>{type.title}</Text>
              <Text style={styles.contentCount}>{type.count} items</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
          </Pressable>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.updateCard}>
            <MaterialIcons name="library-books" size={20} color={colors.info} />
            <View style={styles.updateContent}>
              <Text style={styles.updateText}>Total content items</Text>
              <Text style={styles.updateTime}>{counts.materials + counts.tests + counts.videos + counts.images}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  return <Screen>{isWeb ? <AdminWebShell title="Content">{content}</AdminWebShell> : content}</Screen>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.lg,
    flexWrap: 'wrap',
    rowGap: spacing.md,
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
  contentContainer: {
    paddingBottom: spacing.xxl,
  },
  contentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  contentCardPressed: {
    opacity: 0.8,
  },
  contentIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(220, 20, 60, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  contentInfo: {
    flex: 1,
  },
  contentTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  contentCount: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  updateCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  updateContent: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  updateText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  updateTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
});
