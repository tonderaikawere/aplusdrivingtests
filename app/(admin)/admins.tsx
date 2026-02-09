import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Input } from '@/components/ui/Input';
import { authService } from '@/template';
import { colors, spacing, typography } from '@/constants/theme';
import { User } from '@/types';

export default function AdminAdminsScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';

  const [admins, setAdmins] = useState<User[]>([]);
  const [query, setQuery] = useState('');

  const load = async () => {
    const all = (await (authService as any).adminListUsers()) as any as User[];
    setAdmins(all.filter((u) => u.role === 'admin'));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter((a) => `${a.full_name || ''} ${a.username || ''} ${a.email || ''}`.toLowerCase().includes(q));
  }, [admins, query]);

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Admins</Text>
          <Text style={styles.subtitle}>{admins.length} total admins</Text>
        </View>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push({ pathname: '/(admin)/settings-user-management', params: { createRole: 'admin' } } as any)}
        >
          <MaterialIcons name="person-add" size={24} color={colors.white} />
        </Pressable>
      </View>

      <View style={styles.filtersCard}>
        <Input
          label="Search"
          placeholder="Search admins by name or email"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
        <Text style={styles.hint}>
          Manage roles, emails, and create admins in User Management.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All admins</Text>
      </View>

      {filtered.map((u) => (
        <Pressable
          key={u.id}
          style={({ pressed }) => [styles.listItem, pressed && { opacity: 0.85 }]}
          onPress={() => router.push(`/(admin)/admin/${u.id}` as any)}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.itemTitle}>{u.full_name || u.username || u.email}</Text>
            <Text style={styles.itemMeta}>{u.email} • {u.id}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
        </Pressable>
      ))}
    </ScrollView>
  );

  return <Screen>{isWeb ? <AdminWebShell title="Admins" hideSearch>{content}</AdminWebShell> : content}</Screen>;
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.md,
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
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  hint: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  sectionHeader: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  itemTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
});
