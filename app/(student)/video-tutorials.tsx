import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { getVideoTutorials } from '@/services/database';
import { VideoTutorial } from '@/types';

export default function VideoTutorialsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const [tutorials, setTutorials] = useState<VideoTutorial[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const list = await getVideoTutorials();
    setTutorials(list);
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          {!isDashboard && (
            <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.85 }}>
              <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>
          )}
          <Text style={styles.title}>Video Tutorials</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          {tutorials.map((t) => (
            <Pressable
              key={t.id}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
              onPress={() => router.push(`/(student)/video/${t.id}` as any)}
            >
              <View style={styles.cardRow}>
                <View style={styles.iconWrap}>
                  <MaterialIcons name="play-circle-outline" size={26} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{t.title}</Text>
                  {!!t.description && <Text style={styles.cardSubtitle} numberOfLines={2}>{t.description}</Text>}
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
              </View>
            </Pressable>
          ))}

          {tutorials.length === 0 && (
            <View style={styles.empty}>
              <MaterialIcons name="ondemand-video" size={64} color={colors.textMuted} />
              <Text style={styles.emptyText}>No video tutorials available</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Videos">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  empty: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
});
