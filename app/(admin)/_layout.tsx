import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { useAppColors } from '@/hooks/useAppColors';
import { useAuth } from '@/template';
import { useRouter } from 'expo-router';
import { useResponsive } from '@/components/useResponsive';

export default function AdminLayout() {
  const router = useRouter();
  const { user, loading, initialized } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDashboard } = useResponsive();
  const colors = useAppColors();

  const bottomSpace = Math.max(110, insets.bottom + 110);

  React.useEffect(() => {
    if (!initialized || loading) return;
    if (user?.role && user.role !== 'admin') {
      router.replace('/(student)/home' as any);
    }
  }, [user, loading, initialized, router]);

  const hiddenTabOptions = {
    href: null as any,
    tabBarItemStyle: { display: 'none' as const },
  };

  const tabBarStyle = {
    position: 'absolute' as const,
    left: 12,
    right: 12,
    bottom: Math.max(10, insets.bottom),
    height: 64,
    paddingBottom: 10,
    paddingTop: 10,
    borderRadius: 22,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  };

  const webHiddenTabBarStyle = Platform.OS === 'web' && isDashboard ? ({ display: 'none' } as const) : undefined;

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        sceneContainerStyle: {
          backgroundColor: colors.background,
          paddingBottom: bottomSpace,
        },
        tabBarStyle: webHiddenTabBarStyle || tabBarStyle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarItemStyle: {
          borderRadius: 18,
        },
        tabBarHideOnKeyboard: Platform.OS !== 'web',
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="dashboard" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="students"
        options={{
          title: 'Students',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="study"
        options={{
          title: 'Study',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="menu-book" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="tests"
        options={{
          title: 'Tests',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="assignment" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="settings" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="admins" options={hiddenTabOptions} />
      <Tabs.Screen name="exercise" options={hiddenTabOptions} />
      <Tabs.Screen name="profile" options={hiddenTabOptions} />

      <Tabs.Screen name="settings-school-information" options={hiddenTabOptions} />
      <Tabs.Screen name="settings-user-management" options={hiddenTabOptions} />
      <Tabs.Screen name="settings-notifications" options={hiddenTabOptions} />
      <Tabs.Screen name="settings-reports" options={hiddenTabOptions} />
      <Tabs.Screen name="settings-backup-restore" options={hiddenTabOptions} />
      <Tabs.Screen name="settings-system-settings" options={hiddenTabOptions} />

      <Tabs.Screen name="content" options={hiddenTabOptions} />
      <Tabs.Screen name="content-study-materials" options={hiddenTabOptions} />
      <Tabs.Screen name="content-practice-tests" options={hiddenTabOptions} />
      <Tabs.Screen name="content-video-tutorials" options={hiddenTabOptions} />
      <Tabs.Screen name="content-images-diagrams" options={hiddenTabOptions} />

      <Tabs.Screen key="student_add" name="student/add" options={hiddenTabOptions} />
      <Tabs.Screen key="student_id" name="student/[id]" options={hiddenTabOptions} />

      <Tabs.Screen key="admin_id" name="admin/[id]" options={hiddenTabOptions} />
    </Tabs>
  );
}
