import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { colors, spacing, typography } from '@/constants/theme';
import { useAlert, useAuth } from '@/template';

export default function ChangeUsernameScreen() {
  const router = useRouter();
  const { user, updateProfile, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const { isDashboard } = useResponsive();

  const initialUsername = useMemo(() => user?.username || '', [user?.username]);
  const [username, setUsername] = useState(initialUsername);

  const onSave = async () => {
    const next = username.trim();

    if (!next) {
      showAlert('Error', 'Please enter a username');
      return;
    }

    if (next.length < 3) {
      showAlert('Error', 'Username must be at least 3 characters');
      return;
    }

    const { error } = await updateProfile({ username: next });
    if (error) {
      showAlert('Update Failed', error);
      return;
    }

    showAlert('Success', 'Username updated successfully');
    router.back();
  };

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Change username" />
          </Appbar.Header>
        )}

        <View style={styles.content}>
          <Text style={styles.title}>Update your username</Text>
          <Text style={styles.subtitle}>
            Your username is used across the app. Choose something easy to remember.
          </Text>

          <Input
            label="Username"
            placeholder="Enter a new username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Button title="Save" onPress={onSave} loading={operationLoading} style={styles.button} />
        </View>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Username">{content}</StudentWebShell> : content;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  appbar: {
    backgroundColor: colors.background,
    elevation: 0,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  button: {
    marginTop: spacing.md,
  },
});
