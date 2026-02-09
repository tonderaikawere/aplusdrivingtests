import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';

export default function LegalHubScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const items = [
    {
      id: 'legal-policy',
      title: 'Legal Policy',
      subtitle: 'Privacy, data practices, and legal notices',
      icon: 'gavel',
      route: '/(student)/legal-policy',
    },
    {
      id: 'terms',
      title: 'Terms',
      subtitle: 'Rules for using APlus and the service',
      icon: 'description',
      route: '/(student)/terms',
    },
    {
      id: 'conditions',
      title: 'Conditions',
      subtitle: 'Conditions of use and responsibilities',
      icon: 'fact-check',
      route: '/(student)/conditions',
    },
    {
      id: 'user-agreement',
      title: 'User Agreement',
      subtitle: 'Agreement between you and Kawerify Tech',
      icon: 'handshake',
      route: '/(student)/user-agreement',
    },
  ];

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Legal & Policies" />
          </Appbar.Header>
        )}

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.introTitle}>Read before you use APlus</Text>
          <Text style={styles.introText}>
            These documents explain how APlus works, how data is handled, and the rules for using the app. They are
            written to be easy to read.
          </Text>

          <View style={styles.listCard}>
            {items.map((item, idx) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(item.route as any)}
                style={({ pressed }) => [
                  styles.listRow,
                  idx === items.length - 1 && styles.listRowLast,
                  pressed && styles.listRowPressed,
                ]}
              >
                <View style={styles.rowIcon}>
                  <MaterialIcons name={item.icon as any} size={22} color={colors.primary} />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSubtitle}>{item.subtitle}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>

          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>Note</Text>
            <Text style={styles.noteText}>
              These documents are provided for clarity and transparency. They are not a substitute for professional
              legal advice.
            </Text>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Legal">{content}</StudentWebShell> : content;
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
  introTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  introText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listRowLast: {
    borderBottomWidth: 0,
  },
  listRowPressed: {
    opacity: 0.85,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(220, 20, 60, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  rowSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  noteCard: {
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
