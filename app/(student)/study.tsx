import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Linking, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { getStudyMaterials } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';
import { StudyMaterial } from '@/types';
import { useRouter } from 'expo-router';

export default function StudyScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const isWebDashboard = Platform.OS === 'web' && isDashboard;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const categories = [
    { id: 'all', label: 'All Topics' },
    { id: 'highway_code', label: 'Highway Code' },
    { id: 'driving_tips', label: 'Driving Tips' },
    { id: 'vid_questions', label: 'VID Questions' },
  ];

  useEffect(() => {
    loadMaterials();
  }, [selectedCategory]);

  const loadMaterials = async () => {
    try {
      const data = await getStudyMaterials(selectedCategory);
      setMaterials(data);
    } catch (error) {
      console.error('Error loading materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMaterials();
    setRefreshing(false);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'highway_code':
        return 'traffic';
      case 'driving_tips':
        return 'lightbulb';
      case 'vid_questions':
        return 'quiz';
      default:
        return 'book';
    }
  };

  const content = (
    <Screen>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Study Materials</Text>
          <Text style={styles.subtitle}>Learn at your own pace</Text>
        </View>

        <View style={styles.categoryBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryContent}
          >
            {categories.map((category) => (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id && styles.categoryTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {isWebDashboard ? (
          <View style={[styles.content, styles.scrollContent]}>
          <View style={styles.infoCard}>
            <MaterialIcons name="info-outline" size={20} color={colors.info} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Study tip</Text>
              <Text style={styles.infoText}>
                Read the Highway Code topic first, then take a Practice Test and write short notes for the rules you
                miss.
              </Text>
              <View style={styles.infoLinksRow}>
                <Pressable
                  onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
                  style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.infoLinkText}>A Plus Website</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(student)/video-tutorials' as any)}
                  style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.infoLinkText}>Video Tutorials</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(student)/help-support' as any)}
                  style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.infoLinkText}>Help & Support</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {materials.map((material) => (
            <Pressable
              key={material.id}
              style={({ pressed }) => [
                styles.materialCard,
                pressed && styles.materialCardPressed,
              ]}
              onPress={() => router.push(`/(student)/material/${material.id}` as any)}
            >
              <View style={styles.materialHeader}>
                <View style={styles.materialIcon}>
                  <MaterialIcons
                    name={getCategoryIcon(material.category) as any}
                    size={24}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.materialInfo}>
                  <Text style={styles.materialTitle}>{material.title}</Text>
                  <Text style={styles.materialCategory}>
                    {categories.find(c => c.id === material.category)?.label}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
              </View>
              <Text style={styles.materialPreview} numberOfLines={2}>
                {material.content.split('\n').find(line => !line.startsWith('#') && line.trim())}
              </Text>
            </Pressable>
          ))}

          {materials.length === 0 && !loading && (
            <View style={styles.emptyState}>
              <MaterialIcons name="menu-book" size={64} color={colors.textMuted} />
              <Text style={styles.emptyText}>No study materials available</Text>
            </View>
          )}
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
          >
            <View style={styles.infoCard}>
              <MaterialIcons name="info-outline" size={20} color={colors.info} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Study tip</Text>
                <Text style={styles.infoText}>
                  Read the Highway Code topic first, then take a Practice Test and write short notes for the rules you
                  miss.
                </Text>
                <View style={styles.infoLinksRow}>
                  <Pressable
                    onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
                    style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.infoLinkText}>A Plus Website</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push('/(student)/video-tutorials' as any)}
                    style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.infoLinkText}>Video Tutorials</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push('/(student)/help-support' as any)}
                    style={({ pressed }) => [styles.infoLinkBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.infoLinkText}>Help & Support</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {materials.map((material) => (
              <Pressable
                key={material.id}
                style={({ pressed }) => [
                  styles.materialCard,
                  pressed && styles.materialCardPressed,
                ]}
                onPress={() => router.push(`/(student)/material/${material.id}` as any)}
              >
                <View style={styles.materialHeader}>
                  <View style={styles.materialIcon}>
                    <MaterialIcons
                      name={getCategoryIcon(material.category) as any}
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.materialInfo}>
                    <Text style={styles.materialTitle}>{material.title}</Text>
                    <Text style={styles.materialCategory}>
                      {categories.find(c => c.id === material.category)?.label}
                    </Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
                </View>
                <Text style={styles.materialPreview} numberOfLines={2}>
                  {material.content.split('\n').find(line => !line.startsWith('#') && line.trim())}
                </Text>
              </Pressable>
            ))}

            {materials.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <MaterialIcons name="menu-book" size={64} color={colors.textMuted} />
                <Text style={styles.emptyText}>No study materials available</Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Study">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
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
  categoryBar: {
    minHeight: 52,
    paddingVertical: spacing.sm,
  },
  categoryContent: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  infoTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  infoText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  infoLinksRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
  infoLinkBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  infoLinkText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  materialCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  materialCardPressed: {
    opacity: 0.8,
  },
  materialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  materialIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(220, 20, 60, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  materialInfo: {
    flex: 1,
  },
  materialTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  materialCategory: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  materialPreview: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
});
