import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { endVideoSession, getVideoTutorialById, startVideoSession } from '@/services/database';
import { VideoTutorial } from '@/types';
import { useAuth } from '@/template';

export default function VideoTutorialDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { isDashboard } = useResponsive();

  const tutorialId = typeof id === 'string' ? id : '';
  const [tutorial, setTutorial] = useState<VideoTutorial | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const load = async () => {
    if (!tutorialId) return;
    const t = await getVideoTutorialById(tutorialId);
    setTutorial(t);
  };

  useEffect(() => {
    load();
  }, [tutorialId]);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;

      const start = async () => {
        if (!active) return;
        if (!user?.id) return;
        if (!tutorialId) return;
        if (sessionIdRef.current) return;

        const session = await startVideoSession({
          student_id: user.id,
          tutorial_id: tutorialId,
        });
        sessionIdRef.current = session.id;
      };

      start();

      return () => {
        active = false;
        const sid = sessionIdRef.current;
        sessionIdRef.current = null;
        if (sid) {
          endVideoSession(sid).catch(() => null);
        }
      };
    }, [user?.id, tutorialId])
  );

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          {!isDashboard && (
            <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.85 }}>
              <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>
          )}
          <Text style={styles.title} numberOfLines={1}>{tutorial?.title || 'Video'}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{tutorial?.title || '-'}</Text>
            {!!tutorial?.description && <Text style={styles.cardText}>{tutorial.description}</Text>}

            <View style={{ height: spacing.md }} />
            <Pressable
              onPress={() => tutorial?.url && Linking.openURL(tutorial.url)}
              style={({ pressed }) => [styles.openBtn, pressed && { opacity: 0.9 }]}
            >
              <MaterialIcons name="open-in-new" size={20} color={colors.white} />
              <Text style={styles.openBtnText}>Open Video</Text>
            </Pressable>
          </View>

          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>Note</Text>
            <Text style={styles.noteText}>
              This screen tracks your watch session time. When you leave this page, the session ends and Admin can see it live.
            </Text>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Video">{content}</StudentWebShell> : content;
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
    flex: 1,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  openBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  openBtnText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.white,
  },
  noteCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
  },
  noteTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  noteText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
