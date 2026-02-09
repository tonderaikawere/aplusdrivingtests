import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authService, useAuth } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';
import { User } from '@/types';

export default function AdminUserManagementScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const params = useLocalSearchParams();

  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<User['role']>('student');
  const [password, setPassword] = useState('');

  const resetForm = () => {
    setEmail('');
    setUsername('');
    setFullName('');
    setRole('student');
    setPassword('');
  };

  const load = async () => {
    setLoading(true);
    try {
      const list = await (authService as any).adminListUsers();
      setUsers(list as any);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    resetForm();
  };

  const startCreateRole = (nextRole: User['role']) => {
    setIsCreating(true);
    setEditingId(null);
    resetForm();
    setRole(nextRole);
  };

  useEffect(() => {
    const createRole = String((params as any)?.createRole || '').toLowerCase();
    if (createRole !== 'admin' && createRole !== 'student') return;
    startCreateRole(createRole as any);
  }, [params]);

  const startEdit = (u: User) => {
    setIsCreating(false);
    setEditingId(u.id);
    setEmail(u.email || '');
    setUsername(u.username || '');
    setFullName(u.full_name || '');
    setRole(u.role || 'student');
    setPassword('');
  };

  const cancel = () => {
    setIsCreating(false);
    setEditingId(null);
    resetForm();
  };

  const canSubmit = useMemo(() => {
    if (!email.trim()) return false;
    return true;
  }, [email]);

  const submit = async () => {
    if (!canSubmit) return;
    try {
      if (isCreating) {
        await (authService as any).adminCreateInvite({
          email: email.trim(),
          role,
          username: username.trim() || undefined,
          full_name: fullName.trim() || undefined,
          created_by_uid: user?.id,
        });
        Alert.alert('Invite created', `Invite saved for ${email.trim().toLowerCase()} (${role}).\n\nThey must sign up from the Login screen using the same email.`);
      } else if (editingId) {
        await (authService as any).adminUpdateUser(editingId, {
          email: email.trim(),
          username: username.trim() || undefined,
          full_name: fullName.trim() || undefined,
          role,
        });
      }
      cancel();
      await load();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not save user');
    }
  };

  const confirmDelete = (u: User) => {
    if (u.id === user?.id) {
      Alert.alert('Not allowed', 'You cannot delete your own account while logged in.');
      return;
    }
    Alert.alert('Delete user?', u.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await (authService as any).adminDeleteUser(u.id);
            await load();
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete user');
          }
        },
      },
    ]);
  };

  const content = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="User Management" />
          <Appbar.Action icon="plus" onPress={startCreate as any} />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {isWeb && !(isCreating || editingId) && (
            <View style={{ marginBottom: spacing.lg }}>
              <View style={styles.row}>
                <Button title="Add student" onPress={() => startCreateRole('student')} />
                <Button title="Add admin" onPress={() => startCreateRole('admin')} />
              </View>
            </View>
          )}
          {(isCreating || editingId) && (
            <View style={styles.card}>
              <Text style={styles.title}>{isCreating ? 'Invite user' : 'Edit user'}</Text>
              <Input label="Email" placeholder="user@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" />
              <Input label="Username" placeholder="username" value={username} onChangeText={setUsername} autoCapitalize="none" />
              <Input label="Full name" placeholder="Full Name" value={fullName} onChangeText={setFullName} />
              <Input
                label="Role (admin | student)"
                placeholder="student"
                value={role}
                onChangeText={(v) => setRole(((v as any) || 'student') as any)}
                autoCapitalize="none"
              />

              <View style={styles.row}>
                <Button title="Cancel" variant="outline" onPress={cancel} />
                <Button title="Save" onPress={submit} disabled={!canSubmit} />
              </View>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All users</Text>
            <Text style={styles.sectionSubtitle}>{loading ? 'Loading…' : `${users.length} users`}</Text>
          </View>

          {users.map((u) => (
            <Pressable
              key={u.id}
              style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]}
              onPress={() => startEdit(u)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{u.email}</Text>
                <Text style={styles.itemMeta}>{u.role} • {u.full_name || u.username || u.id}</Text>
              </View>
              <Pressable
                onPress={(e: any) => {
                  e?.stopPropagation?.();
                  confirmDelete(u);
                }}
                onPressIn={(e: any) => e?.stopPropagation?.()}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </Pressable>
          ))}
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Users">{content}</AdminWebShell> : content}</Screen>;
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
    marginBottom: spacing.lg,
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
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionHeader: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  itemTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  deleteBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  deleteText: {
    color: colors.error,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
