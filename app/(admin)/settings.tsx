import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { clearUser } from '@/services/storage';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { useAlert, useAuth } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';
import { useResponsive } from '@/components/useResponsive';

export default function AdminSettingsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { logout } = useAuth();
  const { isDashboard } = useResponsive();
  const isWebDesktop = Platform.OS === 'web' && isDashboard;

  const handleLogout = () => {
    showAlert(
      'Confirm Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            await clearUser();
            router.replace('/login');
          },
        },
      ]
    );
  };

  const settingsOptions = [
    {
      id: '1',
      title: 'School Information',
      icon: 'info',
      action: () => router.push('/(admin)/settings-school-information' as any),
    },
    {
      id: '2',
      title: 'User Management',
      icon: 'admin-panel-settings',
      action: () => router.push('/(admin)/settings-user-management' as any),
    },
    {
      id: '3',
      title: 'Notifications',
      icon: 'notifications',
      action: () => router.push('/(admin)/settings-notifications' as any),
    },
    {
      id: '4',
      title: 'Reports',
      icon: 'assessment',
      action: () => router.push('/(admin)/settings-reports' as any),
    },
    {
      id: '5',
      title: 'Backup & Restore',
      icon: 'backup',
      action: () => router.push('/(admin)/settings-backup-restore' as any),
    },
    {
      id: '6',
      title: 'System Settings',
      icon: 'settings',
      action: () => router.push('/(admin)/settings-system-settings' as any),
    },
  ];

  const content = (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Admin Settings</Text>
          <Text style={styles.subtitle}>A Plus Driving School</Text>
        </View>

        <View style={styles.section}>
          {settingsOptions.map((option) => (
            <Pressable
              key={option.id}
              style={({ pressed }) => [
                styles.optionCard,
                pressed && styles.optionCardPressed,
              ]}
              onPress={option.action}
            >
              <MaterialIcons name={option.icon as any} size={24} color={colors.textPrimary} />
              <Text style={styles.optionText}>{option.title}</Text>
              <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>School Name</Text>
            <Text style={styles.infoValue}>A Plus Driving School</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>Bulawayo, Zimbabwe</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Developed By</Text>
            <Text style={styles.infoValue}>Kawerify Tech</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Website</Text>
            <Pressable onPress={() => Linking.openURL('https://kawerifytech.com')}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Text style={[styles.infoValue, styles.link]}>kawerifytech.com</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={24} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>
  );

  return (
    <Screen>
      {isWebDesktop ? <AdminWebShell title="Settings" hideSearch>{content}</AdminWebShell> : content}
    </Screen>
  );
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
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  optionCardPressed: {
    opacity: 0.8,
  },
  optionText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    marginLeft: spacing.md,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  infoValue: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
  link: {
    color: colors.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.error,
    marginLeft: spacing.sm,
  },
});
