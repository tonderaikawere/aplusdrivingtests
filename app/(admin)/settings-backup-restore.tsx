import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { colors, spacing, typography } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { exportBackendData, importBackendData } from '@/services/database';
import { authService } from '@/template';

export default function AdminBackupRestoreScreen() {
  const router = useRouter();
  const isWeb = Platform.OS === 'web';
  const [exportText, setExportText] = useState('');
  const [importText, setImportText] = useState('');

  const handleExport = async () => {
    const [backend, auth] = await Promise.all([exportBackendData(), (authService as any).adminExportAuthData?.()]);

    const payload = {
      version: 1,
      exported_at: new Date().toISOString(),
      backend,
      auth: auth || null,
    };
    setExportText(JSON.stringify(payload, null, 2));
  };

  const handleImport = async () => {
    try {
      const parsed = JSON.parse(importText);
      if (!parsed?.backend?.keys) throw new Error('Invalid backup: missing backend.keys');

      await importBackendData(parsed.backend);
      if (parsed.auth && (authService as any).adminImportAuthData) {
        await (authService as any).adminImportAuthData(parsed.auth);
      }

      Alert.alert('Imported', 'Backup imported successfully. Restart the app if any screen does not refresh.');
    } catch (e: any) {
      Alert.alert('Import failed', e?.message || 'Invalid JSON');
    }
  };

  const content = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Backup & Restore" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>Export</Text>
          <Text style={styles.text}>Export users, attempts, sessions, and activity events as JSON.</Text>
          <View style={{ height: spacing.md }} />
          <Button title="Generate Export JSON" onPress={handleExport} />
          <View style={{ height: spacing.md }} />
          <TextInput
            value={exportText}
            onChangeText={setExportText}
            placeholder="Export will appear here"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.textArea}
          />
        </View>

        <View style={{ height: spacing.lg }} />

        <View style={styles.card}>
          <Text style={styles.title}>Restore</Text>
          <Text style={styles.text}>Paste a previously exported JSON backup to restore data.</Text>
          <View style={{ height: spacing.md }} />
          <TextInput
            value={importText}
            onChangeText={setImportText}
            placeholder="Paste backup JSON here"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.textArea}
          />
          <View style={{ height: spacing.md }} />
          <Button
            title="Import Backup"
            variant="outline"
            onPress={() => {
              Alert.alert('Import backup?', 'This will overwrite local app data for this device.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Import', style: 'destructive', onPress: handleImport },
              ]);
            }}
          />
        </View>
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Backup">{content}</AdminWebShell> : content}</Screen>;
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
  textArea: {
    minHeight: 160,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
  },
});
