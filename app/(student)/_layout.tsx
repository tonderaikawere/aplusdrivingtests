import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppColors } from '@/hooks/useAppColors';
import { useAuth } from '@/template';
import { useRouter, useSegments } from 'expo-router';
import { getStudentAccessStatus } from '@/services/database';
import { useResponsive } from '@/components/useResponsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

export default function StudentLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { user, loading, initialized } = useAuth();
  const { isDashboard } = useResponsive();
  const colors = useAppColors();
  const insets = useSafeAreaInsets();

  const bottomSpace = Math.max(110, insets.bottom + 110);

  React.useEffect(() => {
    if (!initialized || loading) return;
    if (user?.role === 'admin') {
      router.replace('/(admin)/dashboard' as any);
    }
  }, [user, loading, initialized, router]);

  React.useEffect(() => {
    if (!initialized || loading) return;
    if (!user || user.role !== 'student') return;

    const current = segments?.join('/') || '';
    const isUnlock = current.includes('(student)') && current.includes('unlock-access');
    if (isUnlock) return;

    let cancelled = false;
    (async () => {
      try {
        const status = await getStudentAccessStatus(user.id);
        if (cancelled) return;
        if (!status.active) {
          router.replace('/(student)/unlock-access' as any);
        }
      } catch {
        if (cancelled) return;
        router.replace('/(student)/unlock-access' as any);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialized, loading, user, router, segments]);

  const hiddenTabOptions = {
    href: null as any,
    tabBarItemStyle: { display: 'none' as const },
  };

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        sceneContainerStyle: {
          backgroundColor: colors.background,
          paddingBottom: bottomSpace,
        },
        tabBarStyle: {
          position: 'absolute',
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
          ...(isDashboard ? { display: 'none' as const } : null),
        },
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
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="study"
        options={{
          title: 'Study',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="book" size={size} color={color} />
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
        name="exercise"
        options={{
          title: 'Exercises',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="fitness-center" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: 'Notes',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="note" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="about" options={hiddenTabOptions} />
      <Tabs.Screen name="certificates" options={hiddenTabOptions} />
      <Tabs.Screen name="change-password" options={hiddenTabOptions} />
      <Tabs.Screen name="change-username" options={hiddenTabOptions} />
      <Tabs.Screen name="conditions" options={hiddenTabOptions} />
      <Tabs.Screen name="help-support" options={hiddenTabOptions} />
      <Tabs.Screen name="legal" options={hiddenTabOptions} />
      <Tabs.Screen name="legal-policy" options={hiddenTabOptions} />
      <Tabs.Screen name="material/[id]" options={hiddenTabOptions} />
      <Tabs.Screen name="notifications" options={hiddenTabOptions} />
      <Tabs.Screen name="profile-picture" options={hiddenTabOptions} />
      <Tabs.Screen name="settings" options={hiddenTabOptions} />
      <Tabs.Screen name="take-test/[id]" options={hiddenTabOptions} />
      <Tabs.Screen name="unlock-access" options={hiddenTabOptions} />
      <Tabs.Screen name="terms" options={hiddenTabOptions} />
      <Tabs.Screen name="test-history" options={hiddenTabOptions} />
      <Tabs.Screen name="user-agreement" options={hiddenTabOptions} />
      <Tabs.Screen name="video-tutorials" options={hiddenTabOptions} />
      <Tabs.Screen name="video/[id]" options={hiddenTabOptions} />
    </Tabs>
  );
}
