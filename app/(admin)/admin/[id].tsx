import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Button } from '@/components/ui/Button';
import { authService, useAuth } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';
import { User } from '@/types';

export default function AdminAdminDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const isWeb = Platform.OS === 'web';

  const adminId = typeof id === 'string' ? id : '';

  const { user: currentUser } = useAuth();

  const [admin, setAdmin] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!adminId) return;
    setLoading(true);
    try {
      const users = (await (authService as any).adminListUsers()) as any as User[];
      const found = users.find((u) => u.id === adminId && u.role === 'admin') || null;
      setAdmin(found);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [adminId]);

  const confirmSendPasswordReset = () => {
    if (!admin?.email) return;
    Alert.alert('Send password reset?', admin.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        onPress: async () => {
          try {
            await (authService as any).adminSendPasswordResetEmail(admin.email);
            Alert.alert('Sent', 'Password reset email sent.');
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not send reset email');
          }
        },
      },
    ]);
  };

  const confirmDelete = () => {
    if (!admin) return;
    if (admin.id === currentUser?.id) {
      Alert.alert('Not allowed', 'You cannot delete your own account while logged in.');
      return;
    }
    Alert.alert('Delete admin?', admin.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await (authService as any).adminDeleteUser(admin.id);
            Alert.alert('Deleted', 'Admin deleted successfully.');
            router.replace('/(admin)/admins' as any);
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete admin');
          }
        },
      },
    ]);
  };

  const title = useMemo(() => {
    if (!admin) return 'Admin';
    return admin.full_name || admin.username || admin.email || 'Admin';
  }, [admin]);

  const body = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Admin" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.metaText}>Email: {admin?.email || '-'}</Text>
          <Text style={styles.metaText}>Role: {admin?.role || 'admin'}</Text>
          <Text style={styles.metaText}>ID: {admin?.id || adminId}</Text>
          <Text style={styles.metaText}>{loading ? 'Loading…' : ''}</Text>

          <View style={{ marginTop: spacing.md }}>
            <Button title="Send Password Reset Email" variant="outline" onPress={confirmSendPasswordReset} />
            <View style={{ height: spacing.sm }} />
            <Button title="Edit in User Management" variant="outline" onPress={() => router.push('/(admin)/settings-user-management' as any)} />
            <View style={{ height: spacing.sm }} />
            <Button title="Delete Admin" variant="outline" onPress={confirmDelete} />
          </View>
        </View>
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Admin">{body}</AdminWebShell> : body}</Screen>;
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
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
