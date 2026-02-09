import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';

export default function StudentHelpSupportScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Help & Support" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.title}>Need help?</Text>
            <Text style={styles.text}>
              If something is not working, or you have a question about learning, contact A Plus Driving School or
              Kawerify Tech. Please include your phone model and a short description of the problem.
            </Text>

            <Text style={styles.sectionTitle}>A Plus Driving School</Text>
            <Text style={styles.text}>Phone: +263 77 246 2823</Text>
            <Text style={styles.text}>Email: aplusdrivingschl@gmail.com</Text>
            <Text style={styles.text}>Office: 13 Avenue & JM Nkomo, Moyo Mayson Court, 1st Floor, Office 17, Bulawayo</Text>

            <Pressable
              onPress={() => Linking.openURL('https://aplusdrivingschoolzw.vercel.app/')}
              style={({ pressed }) => [styles.linkButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.linkText}>Visit A Plus website</Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Kawerify Tech</Text>
            <Text style={styles.text}>For app support, updates, and technical issues.</Text>

            <Pressable
              onPress={() => Linking.openURL('https://kawerifytech.com')}
              style={({ pressed }) => [styles.linkButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.linkText}>Visit kawerifytech.com</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Support">{content}</StudentWebShell> : content;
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
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  linkButton: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  linkText: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
});
