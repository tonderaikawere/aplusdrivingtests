import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { colors, spacing, typography } from '@/constants/theme';
import { useAlert, useAuth } from '@/template';

const PRESET_AVATARS = [
  {
    id: 'logo',
    label: 'A Plus Logo',
    uri: 'asset://logo.png',
  },
  {
    id: 'onboarding1',
    label: 'Default 1',
    uri: 'asset://onboarding1.png',
  },
  {
    id: 'onboarding2',
    label: 'Default 2',
    uri: 'asset://onboarding2.png',
  },
  {
    id: 'onboarding3',
    label: 'Default 3',
    uri: 'asset://onboarding3.png',
  },
];

export default function ProfilePictureScreen() {
  const router = useRouter();
  const { user, updateProfile, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const { isDashboard } = useResponsive();

  const initial = useMemo(() => user?.avatar_url || '', [user?.avatar_url]);
  const [avatarUrl, setAvatarUrl] = useState(initial);

  const onSave = async () => {
    const next = avatarUrl.trim();

    if (!next) {
      const { error } = await updateProfile({ avatar_url: undefined });
      if (error) {
        showAlert('Update Failed', error);
        return;
      }
      showAlert('Success', 'Profile picture removed');
      router.back();
      return;
    }

    if (!next.startsWith('http://') && !next.startsWith('https://') && !next.startsWith('asset://')) {
      showAlert('Error', 'Please enter a valid image URL (https://...) or pick a preset avatar');
      return;
    }

    const { error } = await updateProfile({ avatar_url: next });
    if (error) {
      showAlert('Update Failed', error);
      return;
    }

    showAlert('Success', 'Profile picture updated successfully');
    router.back();
  };

  const content = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        {!isDashboard && (
          <Appbar.Header style={styles.appbar}>
            <Appbar.BackAction onPress={() => router.back()} />
            <Appbar.Content title="Profile picture" />
          </Appbar.Header>
        )}

        <View style={styles.content}>
          <Text style={styles.title}>Choose your profile picture</Text>
          <Text style={styles.subtitle}>You can paste an image link or pick a preset.</Text>

          <View style={styles.previewRow}>
            <View style={styles.previewCircle}>
              {avatarUrl ? (
                avatarUrl.startsWith('asset://') ? (
                  <AssetAvatar uri={avatarUrl} />
                ) : (
                  <Image source={{ uri: avatarUrl }} style={styles.previewImage} />
                )
              ) : (
                <Text style={styles.previewText}>No Photo</Text>
              )}
            </View>
          </View>

          <Input
            label="Image URL"
            placeholder="https://..."
            value={avatarUrl}
            onChangeText={setAvatarUrl}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.sectionTitle}>Presets</Text>
          <View style={styles.presets}>
            {PRESET_AVATARS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setAvatarUrl(p.uri)}
                style={({ pressed }) => [styles.presetCard, pressed && styles.presetCardPressed]}
              >
                <View style={styles.presetImageWrap}>
                  <AssetAvatar uri={p.uri} small />
                </View>
                <Text style={styles.presetLabel}>{p.label}</Text>
              </Pressable>
            ))}
          </View>

          <Button title="Save" onPress={onSave} loading={operationLoading} style={styles.button} />
        </View>
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Profile Picture">{content}</StudentWebShell> : content;
}

function AssetAvatar({ uri, small }: { uri: string; small?: boolean }) {
  const fileName = uri.replace('asset://', '');

  const source =
    fileName === 'logo.png'
      ? require('../../assets/images/logo.png')
      : fileName === 'onboarding1.png'
        ? require('../../assets/images/onboarding1.png')
        : fileName === 'onboarding2.png'
          ? require('../../assets/images/onboarding2.png')
          : fileName === 'onboarding3.png'
            ? require('../../assets/images/onboarding3.png')
            : undefined;

  if (!source) {
    return <Text style={styles.previewText}>No Photo</Text>;
  }

  return (
    <Image
      source={source}
      style={small ? styles.presetImage : styles.previewImage}
      resizeMode="cover"
    />
  );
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
  previewRow: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  previewCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: 110,
    height: 110,
  },
  previewText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  sectionTitle: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  presets: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  presetCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetCardPressed: {
    opacity: 0.85,
  },
  presetImageWrap: {
    width: '100%',
    height: 90,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  presetImage: {
    width: '100%',
    height: 90,
  },
  presetLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.weights.medium,
  },
  button: {
    marginTop: spacing.lg,
  },
});
