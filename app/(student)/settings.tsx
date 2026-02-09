import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { colors, spacing, typography } from '@/constants/theme';
import { MaterialIcons } from '@expo/vector-icons';

export default function StudentSettingsScreen() {
  const router = useRouter();
  const { isDashboard } = useResponsive();

  const sections = [
    {
      id: 'app',
      title: 'App',
      items: [
        {
          id: 'notifications',
          title: 'Notifications',
          subtitle: 'Reminders, updates, and results',
          icon: 'notifications',
          route: '/(student)/notifications',
        },
      ],
    },
    {
      id: 'support',
      title: 'Support',
      items: [
        {
          id: 'help',
          title: 'Help & Support',
          subtitle: 'Contact A Plus Driving School or Kawerify Tech',
          icon: 'help-outline',
          route: '/(student)/help-support',
        },
      ],
    },
    {
      id: 'about',
      title: 'About',
      items: [
        {
          id: 'about-screen',
          title: 'About A Plus',
          subtitle: 'School info, contacts, and story',
          icon: 'info-outline',
          route: '/(student)/about',
        },
      ],
    },
    {
      id: 'legal',
      title: 'Legal & Policies',
      items: [
        {
          id: 'legal-hub',
          title: 'Legal & Policies',
          subtitle: 'Legal Policy, Terms, Conditions, and User Agreement',
          icon: 'policy',
          route: '/(student)/legal',
        },
      ],
    },
  ];

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>Manage app preferences, support and legal</Text>
          </View>

          {sections.map((section) => (
            <View key={section.id} style={styles.sectionBlock}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.listCard}>
                {section.items.map((item, idx) => (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(item.route as any)}
                    style={({ pressed }) => [
                      styles.listRow,
                      idx === section.items.length - 1 && styles.listRowLast,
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

              {section.id === 'legal' && (
                <View style={styles.noteCard}>
                  <Text style={styles.noteTitle}>Important</Text>
                  <Text style={styles.noteText}>
                    These documents are provided to explain how APlus works and what to expect when using the app.
                    If you need legal advice for your specific situation, consult a qualified professional.
                  </Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Settings">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.lg,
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
  sectionBlock: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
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
    minWidth: 0,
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
