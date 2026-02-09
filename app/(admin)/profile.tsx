import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { useAuth, useAlert } from '@/template';
import { clearUser } from '@/services/storage';
import { colors, spacing, typography } from '@/constants/theme';

export default function AdminProfileScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const { user, logout } = useAuth();
  const { showAlert } = useAlert();

  const initials = (user?.full_name || user?.username || user?.email || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  const onLogout = () => {
    showAlert('Confirm Logout', 'Are you sure you want to log out?', [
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
    ]);
  };

  const content = (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials || 'A'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.full_name || user?.username || 'Admin'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
          <Text style={styles.meta}>Role: {user?.role || 'admin'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
          onPress={() => router.push('/(admin)/settings' as any)}
        >
          <MaterialIcons name="settings" size={20} color={colors.textPrimary} />
          <Text style={styles.actionText}>Open settings</Text>
          <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
          onPress={() => router.push('/(admin)/settings-user-management' as any)}
        >
          <MaterialIcons name="manage-accounts" size={20} color={colors.textPrimary} />
          <Text style={styles.actionText}>User management</Text>
          <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.85 }]}
        onPress={onLogout}
      >
        <MaterialIcons name="logout" size={22} color={colors.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Profile">{content}</AdminWebShell> : content}</Screen>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: `${colors.primary}12`,
    borderWidth: 1,
    borderColor: `${colors.primary}22`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  name: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  email: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  meta: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 6,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  actionText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.error,
  },
});
