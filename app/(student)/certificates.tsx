import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';

export default function StudentCertificatesScreen() {
  const router = useRouter();

  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Certificates" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.title}>No certificates yet</Text>
            <Text style={styles.text}>Complete tests with a passing score to earn certificates.</Text>
            <Text style={styles.text}>
              Certificates are intended to motivate your progress. Keep practicing and review your mistakes after each
              attempt.
            </Text>

            <Text style={styles.label}>Need help?</Text>
            <Pressable
              onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
              style={({ pressed }) => [styles.linkButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.linkText}>Visit A Plus Driving School</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Certificates">{content}</StudentWebShell> : content;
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
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  linkButton: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  linkText: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
});
