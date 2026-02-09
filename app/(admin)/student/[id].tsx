import React, { useEffect, useMemo, useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Appbar } from 'react-native-paper';
import { Screen } from '@/components/layout/Screen';
import { AdminWebShell } from '@/components/layout/AdminWebShell';
import { Button } from '@/components/ui/Button';
import { authService } from '@/template';
import { adminSetStudentAccess, adminSetStudentLocked, getStudentAccessStatus, getActivityEvents, getStudentStats, getStudentStudySessions, getStudentVideoSessions, getTestAttempts, resetStudentData } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';
import { User } from '@/types';
import { useFocusEffect } from '@react-navigation/native';
import { Input } from '@/components/ui/Input';

export default function AdminStudentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const studentId = typeof id === 'string' ? id : '';
  const [student, setStudent] = useState<User | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [attempts, setAttempts] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [videoSessions, setVideoSessions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [avgScore, setAvgScore] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [lastStudyDate, setLastStudyDate] = useState<string | undefined>(undefined);

  const [accessStatus, setAccessStatus] = useState<{ active: boolean; locked: boolean; activated: boolean; expiresAt?: Date | null; codeRef?: string | null } | null>(null);
  const [accessMonths, setAccessMonths] = useState('3');

  const [busy, setBusy] = useState<null | 'save' | 'access' | 'lock' | 'delete' | 'reset' | 'pwreset'>(null);

  const load = async () => {
    const users = await (authService as any).adminListUsers();
    const found = (users as any as User[]).find((u) => u.id === studentId) || null;
    setStudent(found);
    if (found && !editingProfile) {
      setEditFullName(found.full_name || '');
      setEditUsername(found.username || '');
      setEditPhone(found.phone || '');
      setEditEmail(found.email || '');
    }

    try {
      const status = await getStudentAccessStatus(studentId);
      setAccessStatus({
        active: status.active,
        locked: status.locked,
        activated: status.activated,
        expiresAt: status.expiresAt,
        codeRef: (status as any).codeRef,
      });
    } catch {
      setAccessStatus(null);
    }

    const stats = await getStudentStats(studentId);
    setAvgScore(stats.progress?.average_score || 0);
    setTotalAttempts(stats.totalAttempts || 0);
    setLastStudyDate(stats.progress?.last_study_date);

    const atts = await getTestAttempts(studentId);
    setAttempts(atts);

    const sess = await getStudentStudySessions(studentId);
    setSessions(sess);

    const vs = await getStudentVideoSessions(studentId);
    setVideoSessions(vs);

    const ev = await getActivityEvents({ studentId, limit: 20 });
    setEvents(ev as any);
  };

  useEffect(() => {
    if (!studentId) return;
    load();
  }, [studentId]);

  useFocusEffect(
    React.useCallback(() => {
      if (!studentId) return;
      let cancelled = false;
      let interval: any;

      const tick = async () => {
        if (cancelled) return;
        await load();
      };

      tick();
      interval = setInterval(tick, 4000);

      return () => {
        cancelled = true;
        if (interval) clearInterval(interval);
      };
    }, [studentId])
  );

  const studySeconds = useMemo(() => {
    const fromAttempts = (attempts || []).reduce((sum, a) => {
      if (typeof a.time_taken === 'number') return sum + a.time_taken;
      if (a.started_at && a.completed_at) {
        const diff = new Date(a.completed_at).getTime() - new Date(a.started_at).getTime();
        return sum + Math.max(0, Math.round(diff / 1000));
      }
      return sum;
    }, 0);

    const fromSessions = (sessions || []).reduce((sum, s) => sum + (typeof s.duration_seconds === 'number' ? s.duration_seconds : 0), 0);
    const fromVideos = (videoSessions || []).reduce((sum, s) => sum + (typeof s.duration_seconds === 'number' ? s.duration_seconds : 0), 0);
    return fromAttempts + fromSessions + fromVideos;
  }, [attempts, sessions, videoSessions]);

  const studyHours = useMemo(() => {
    return (studySeconds / 3600).toFixed(2);
  }, [studySeconds]);

  const lastActivity = useMemo(() => {
    const iso = events?.[0]?.created_at;
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }, [events]);

  const saveProfile = async () => {
    if (!studentId) return;
    try {
      setBusy('save');
      await (authService as any).adminUpdateUser(studentId, {
        email: editEmail.trim() || student?.email || '',
        full_name: editFullName.trim() || undefined,
        username: editUsername.trim() || undefined,
        phone: editPhone.trim() || undefined,
        role: 'student',
      });
      Alert.alert('Saved', 'Student profile updated.');
      setEditingProfile(false);
      await load();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not update student');
    } finally {
      setBusy(null);
    }
  };

  const renderEventLabel = (type?: string) => {
    switch (type) {
      case 'material_opened':
        return 'Opened material';
      case 'material_closed':
        return 'Closed material';
      case 'video_opened':
        return 'Opened video';
      case 'video_closed':
        return 'Closed video';
      case 'test_started':
        return 'Started test';
      case 'test_submitted':
        return 'Submitted test';
      case 'test_timeout':
        return 'Timed out test';
      case 'user_created':
        return 'User created';
      default:
        return type || 'Activity';
    }
  };

  const confirmDelete = () => {
    if (!student) return;
    Alert.alert('Delete student?', student.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await (authService as any).adminDeleteUser(student.id);
            Alert.alert('Deleted', 'Student deleted successfully.');
            router.back();
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not delete student');
          }
        },
      },
    ]);
  };

  const confirmReset = () => {
    if (!student) return;
    Alert.alert('Reset student data?', student.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          try {
            await resetStudentData(student.id);
            await load();
            Alert.alert('Reset', 'Student data has been reset.');
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not reset student data');
          }
        },
      },
    ]);
  };

  const confirmSendPasswordReset = () => {
    if (!student?.email) return;
    Alert.alert('Send password reset?', student.email, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        onPress: async () => {
          try {
            await (authService as any).adminSendPasswordResetEmail(student.email);
            Alert.alert('Sent', 'Password reset email sent.');
          } catch (e: any) {
            Alert.alert('Failed', e?.message || 'Could not send reset email');
          }
        },
      },
    ]);
  };

  const setAccess = async (opts: { locked?: boolean }) => {
    if (!studentId) return;
    const months = Math.max(1, Math.min(12, Number(accessMonths) || 1));
    try {
      setBusy('access');
      const res = await adminSetStudentAccess({
        student_uid: studentId,
        months,
        locked: opts.locked,
      });
      Alert.alert('Student ID generated', `Student ID: ${res.code}\nValid until: ${res.expiresAt.toLocaleString()}`);
      await load();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not update access');
    } finally {
      setBusy(null);
    }
  };

  const toggleLock = async () => {
    if (!studentId) return;
    try {
      setBusy('lock');
      await adminSetStudentLocked({ student_uid: studentId, locked: !accessStatus?.locked });
      await load();
      Alert.alert('Updated', accessStatus?.locked ? 'Student unlocked.' : 'Student locked.');
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not update lock status');
    } finally {
      setBusy(null);
    }
  };

  const isWeb = Platform.OS === 'web';
  const content = (
    <View style={styles.container}>
      {!isWeb && (
        <Appbar.Header style={styles.appbar}>
          <Appbar.BackAction onPress={() => router.back()} />
          <Appbar.Content title="Student" />
        </Appbar.Header>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerCard}>
            <View style={styles.headerTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>Student</Text>
                <Text style={styles.headerTitle}>{student?.full_name || student?.username || student?.email || studentId}</Text>
                <Text style={styles.headerSub}>{student?.email || '-'}</Text>
              </View>

              <View style={styles.chipsRow}>
                <View style={[styles.chip, accessStatus?.active ? styles.chipSuccess : styles.chipNeutral]}>
                  <Text style={[styles.chipText, accessStatus?.active ? styles.chipTextSuccess : styles.chipTextNeutral]}>
                    {accessStatus?.active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
                <View style={[styles.chip, accessStatus?.locked ? styles.chipDanger : styles.chipSuccess]}>
                  <Text style={[styles.chipText, accessStatus?.locked ? styles.chipTextDanger : styles.chipTextSuccess]}>
                    {accessStatus?.locked ? 'Locked' : 'Unlocked'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.kvGrid}>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Student ID</Text>
                <Text style={styles.kvValue}>{accessStatus?.codeRef || '-'}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>UID</Text>
                <Text style={styles.kvValue} numberOfLines={1}>{studentId || '-'}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Expires</Text>
                <Text style={styles.kvValue}>{accessStatus?.expiresAt ? accessStatus.expiresAt.toLocaleString() : '-'}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Last activity</Text>
                <Text style={styles.kvValue}>{lastActivity}</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.kvGrid}>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Total attempts</Text>
                <Text style={styles.kvValue}>{totalAttempts}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Average score</Text>
                <Text style={styles.kvValue}>{Math.round(avgScore)}%</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Study sessions</Text>
                <Text style={styles.kvValue}>{sessions.length}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Video sessions</Text>
                <Text style={styles.kvValue}>{videoSessions.length}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Total study time</Text>
                <Text style={styles.kvValue}>{studyHours} hours</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={styles.kvLabel}>Last study date</Text>
                <Text style={styles.kvValue}>{lastStudyDate ? new Date(lastStudyDate).toLocaleString() : '-'}</Text>
              </View>
            </View>

            <View style={{ marginTop: spacing.md }}>
              <Text style={styles.sectionTitle}>Profile</Text>
              {!editingProfile ? (
                <Button title="Edit Profile" size="small" variant="outline" onPress={() => setEditingProfile(true)} />
              ) : (
                <>
                  <Input label="Full name" placeholder="Full name" value={editFullName} onChangeText={setEditFullName} />
                  <Input label="Username" placeholder="username" value={editUsername} onChangeText={setEditUsername} autoCapitalize="none" />
                  <Input label="Phone" placeholder="Phone" value={editPhone} onChangeText={setEditPhone} autoCapitalize="none" />
                  <Input label="Email" placeholder="Email" value={editEmail} onChangeText={setEditEmail} autoCapitalize="none" />

                  <View style={{ height: spacing.sm }} />
                  <View style={styles.row}>
                    <Button title="Cancel" size="small" variant="outline" onPress={() => {
                      setEditingProfile(false);
                      setEditFullName(student?.full_name || '');
                      setEditUsername(student?.username || '');
                      setEditPhone(student?.phone || '');
                      setEditEmail(student?.email || '');
                    }} />
                    <Button title="Save" size="small" onPress={saveProfile} loading={busy === 'save'} disabled={busy !== null} />
                  </View>
                </>
              )}
            </View>

            <View style={{ marginTop: spacing.md }}>
              <Text style={styles.sectionTitle}>Access Control</Text>
              <Input
                label="Duration (months 1-12)"
                placeholder="3"
                value={accessMonths}
                onChangeText={setAccessMonths}
                keyboardType="number-pad"
              />
              <View style={{ height: spacing.sm }} />
              <View style={styles.row}>
                <Button
                  title="Generate / Renew Student ID"
                  size="small"
                  onPress={() => setAccess({ locked: false })}
                  loading={busy === 'access'}
                  disabled={busy !== null}
                />
                <Button
                  title={accessStatus?.locked ? 'Unlock Student' : 'Lock Student'}
                  size="small"
                  variant="outline"
                  onPress={toggleLock}
                  loading={busy === 'lock'}
                  disabled={busy !== null}
                />
              </View>
            </View>

            <View style={{ marginTop: spacing.md }}>
              <View style={styles.row}>
                <Button title="Delete Student" size="small" variant="outline" onPress={confirmDelete} disabled={busy !== null} />
                <Button title="Send Password Reset Email" size="small" variant="outline" onPress={confirmSendPasswordReset} disabled={busy !== null} />
              </View>
              <View style={{ height: spacing.sm }} />
              <Button title="Reset Student Data" size="small" variant="outline" onPress={confirmReset} disabled={busy !== null} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Attempts</Text>
            {attempts.slice(0, 10).map((a) => (
              <View key={a.id} style={styles.attemptCard}>
                <Text style={styles.attemptTitle}>{a.tests?.title || a.test_id}</Text>
                <Text style={styles.attemptMeta}>
                  Score: {a.score}% • Passed: {a.passed ? 'Yes' : 'No'} • {a.total_questions || '-'} questions
                </Text>
                <Text style={styles.attemptMeta}>
                  Time: {typeof a.time_taken === 'number' ? `${Math.round(a.time_taken / 60)} min` : '-'} • Completed: {a.completed_at ? new Date(a.completed_at).toLocaleString() : '-'}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Study Sessions</Text>
            {sessions.slice(0, 10).map((s) => (
              <View key={s.id} style={styles.attemptCard}>
                <Text style={styles.attemptTitle}>{s.material_id}</Text>
                <Text style={styles.attemptMeta}>
                  Duration: {Math.round((s.duration_seconds || 0) / 60)} min
                </Text>
                <Text style={styles.attemptMeta}>
                  Ended: {s.ended_at ? new Date(s.ended_at).toLocaleString() : '-'}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Video Sessions</Text>
            {videoSessions.slice(0, 10).map((s) => (
              <View key={s.id} style={styles.attemptCard}>
                <Text style={styles.attemptTitle}>{s.tutorial_id}</Text>
                <Text style={styles.attemptMeta}>Duration: {Math.round((s.duration_seconds || 0) / 60)} min</Text>
                <Text style={styles.attemptMeta}>Ended: {s.ended_at ? new Date(s.ended_at).toLocaleString() : '-'}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Activity Timeline</Text>
            {events.slice(0, 20).map((e: any) => (
              <View key={e.id} style={styles.attemptCard}>
                <Text style={styles.attemptTitle}>{renderEventLabel(e.type)}</Text>
                <Text style={styles.attemptMeta}>{e.created_at ? new Date(e.created_at).toLocaleString() : '-'}</Text>
              </View>
            ))}
          </View>
      </ScrollView>
    </View>
  );

  return <Screen edges={['top']}>{isWeb ? <AdminWebShell title="Student" hideSearch>{content}</AdminWebShell> : content}</Screen>;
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
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerSub: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  chipSuccess: {
    backgroundColor: `${colors.success}12`,
    borderColor: `${colors.success}40`,
  },
  chipTextSuccess: {
    color: colors.success,
  },
  chipDanger: {
    backgroundColor: `${colors.error}12`,
    borderColor: `${colors.error}40`,
  },
  chipTextDanger: {
    color: colors.error,
  },
  chipNeutral: {
    backgroundColor: `${colors.textMuted}10`,
    borderColor: `${colors.textMuted}20`,
  },
  chipTextNeutral: {
    color: colors.textSecondary,
  },
  kvGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  kvItem: {
    minWidth: 220,
    flexGrow: 1,
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  kvLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  kvValue: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    marginTop: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  attemptCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  attemptTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  attemptMeta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
