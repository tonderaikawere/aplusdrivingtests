import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/template';
import { useResponsive } from '@/components/useResponsive';

type NavItem = {
  key: string;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  href: string;
};

export function AdminWebShell({
  title,
  children,
  hideSearch,
}: {
  title: string;
  children: React.ReactNode;
  hideSearch?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { isDashboard } = useResponsive();
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(() => {
    if (Platform.OS !== 'web') return false;
    try {
      return globalThis?.localStorage?.getItem('admin_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const navItems: NavItem[] = useMemo(
    () => [
      { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: '/(admin)/dashboard' },
      { key: 'students', label: 'Students', icon: 'people', href: '/(admin)/students' },
      { key: 'admins', label: 'Admins', icon: 'admin-panel-settings', href: '/(admin)/admins' },
      { key: 'study', label: 'Study', icon: 'menu-book', href: '/(admin)/study' },
      { key: 'tests', label: 'Tests', icon: 'assignment', href: '/(admin)/tests' },
      { key: 'exercise', label: 'Exercise', icon: 'fitness-center', href: '/(admin)/exercise' },
      { key: 'reports', label: 'Reports', icon: 'assessment', href: '/(admin)/settings-reports' },
      { key: 'settings', label: 'Settings', icon: 'settings', href: '/(admin)/settings' },
      { key: 'profile', label: 'Profile', icon: 'person', href: '/(admin)/profile' },
    ],
    []
  );

  if (Platform.OS !== 'web' || !isDashboard) {
    return <>{children}</>;
  }

  const normalizePath = (p: string) => p.replace('/(student)', '').replace('/(admin)', '');

  const isActiveHref = (href: string, key: string) => {
    if (!pathname) return false;
    const path = normalizePath(pathname);
    const target = normalizePath(href);

    if (path === target) return true;
    if (path.startsWith(target + '/')) return true;

    // Custom groupings for nested routes
    if (key === 'students') {
      return path.startsWith('/student/');
    }
    if (key === 'admins') {
      return path.startsWith('/admin/');
    }
    if (key === 'study') {
      return (
        path.startsWith('/content-study-materials') ||
        path.startsWith('/content-video-tutorials')
      );
    }
    if (key === 'tests') {
      return path.startsWith('/content-practice-tests');
    }
    if (key === 'reports') {
      return path.startsWith('/settings-reports');
    }
    if (key === 'settings') {
      return path.startsWith('/settings');
    }
    return false;
  };

  const initials = (user?.full_name || user?.username || user?.email || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <View style={styles.root}>
      <View style={[styles.sidebar, collapsed && styles.sidebarCollapsed]}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <MaterialIcons name="shield" size={22} color={colors.primary} />
          </View>
          {!collapsed && (
            <View>
              <Text style={styles.brandTitle}>Admin</Text>
              <Text style={styles.brandSubtitle}>A Plus</Text>
            </View>
          )}
          <Pressable
            onPress={() => {
              setCollapsed((v) => {
                const next = !v;
                try {
                  globalThis?.localStorage?.setItem('admin_sidebar_collapsed', next ? '1' : '0');
                } catch {}
                return next;
              });
            }}
            style={({ pressed }) => [styles.collapseBtn, pressed && { opacity: 0.85 }]}
          >
            <MaterialIcons name={collapsed ? 'chevron-right' : 'chevron-left'} size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.nav}>
          {navItems.map((item) => {
            const active = isActiveHref(item.href, item.key);
            return (
              <Pressable
                key={item.key}
                onPress={() => router.push(item.href as any)}
                style={({ pressed }) => [
                  styles.navItem,
                  collapsed && styles.navItemCollapsed,
                  active && styles.navItemActive,
                  pressed && { opacity: 0.9 },
                ]}
              >
                <MaterialIcons name={item.icon as any} size={18} color={active ? colors.white : colors.textMuted} />
                {!collapsed && <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.topbar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>{title}</Text>
            <Text style={styles.pageSubtitle}>Manage everything in one place</Text>
          </View>

          {!hideSearch && (
            <View style={styles.searchWrap}>
              <MaterialIcons name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>
          )}

          <View style={styles.profileChip}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ maxWidth: 220 }}>
              <Text style={styles.profileName} numberOfLines={1}>
                {user?.full_name || user?.username || 'Admin'}
              </Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {user?.email || ''}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
    ...(Platform.OS === 'web'
      ? ({ height: '100vh', maxHeight: '100vh', overflow: 'hidden' } as any)
      : null),
  },
  sidebar: {
    width: 260,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    padding: spacing.lg,
  },
  sidebarCollapsed: {
    width: 76,
    paddingHorizontal: spacing.sm,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  collapseBtn: {
    marginLeft: 'auto',
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.primary}12`,
    borderWidth: 1,
    borderColor: `${colors.primary}22`,
  },
  brandTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  nav: {
    gap: spacing.xs,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
  },
  navItemCollapsed: {
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  navItemActive: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  navLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.semibold,
  },
  navLabelActive: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  main: {
    flex: 1,
    padding: spacing.lg,
    minHeight: 0,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    rowGap: spacing.md,
    padding: spacing.lg,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  pageTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  pageSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    width: 260,
    minWidth: 220,
    flexGrow: 1,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
    paddingVertical: 0,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.sm,
    flexShrink: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: `${colors.info}18`,
    borderWidth: 1,
    borderColor: `${colors.info}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  profileName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  profileEmail: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  content: {
    flex: 1,
    borderRadius: 18,
    minHeight: 0,
    ...(Platform.OS === 'web' ? ({ overflow: 'auto' } as any) : ({ overflow: 'visible' } as any)),
  },
});
