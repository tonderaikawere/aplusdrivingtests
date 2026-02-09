import React, { useEffect, useState } from 'react';
import { Alert, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/template';
import { activateStudentAccessByCode, getStudentAccessStatus } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';

export default function UnlockAccessScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isDashboard } = useResponsive();

  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [statusText, setStatusText] = useState<string>('Checking access...');

  const load = async () => {
    if (!user) return;
    try {
      const status = await getStudentAccessStatus(user.id);
      if (status.active) {
        router.replace('/(student)/home' as any);
        return;
      }
      if (status.locked) {
        setStatusText('Your access is locked. Please contact your admin.');
        return;
      }
      if (status.expiresAt && status.expiresAt.getTime() <= Date.now()) {
        setStatusText('Your access has expired. Please contact your admin for a new Student ID.');
        return;
      }
      setStatusText('Enter your Student ID to unlock access.');
    } catch {
      setStatusText('Enter your Student ID to unlock access.');
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const onUnlock = async () => {
    if (!user) return;
    setChecking(true);
    try {
      await activateStudentAccessByCode(user.id, code);
      Alert.alert('Unlocked', 'Access activated successfully.');
      router.replace('/(student)/home' as any);
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not verify Student ID');
    } finally {
      setChecking(false);
    }
  };

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Unlock Access</Text>
          <Text style={styles.subtitle}>{statusText}</Text>

          <View style={{ height: spacing.md }} />

          <Input
            label="Student ID"
            placeholder="Enter Student ID"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
          />

          <View style={{ height: spacing.md }} />

          <Button title={checking ? 'Verifying...' : 'Verify & Unlock'} onPress={onUnlock} disabled={checking || !code.trim()} />
        </View>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Unlock Access">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
