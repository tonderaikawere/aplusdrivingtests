import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, RefreshControl, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth, useAlert } from '@/template';
import { Screen } from '@/components/layout/Screen';
import { StudentWebShell } from '@/components/layout/StudentWebShell';
import { useResponsive } from '@/components/useResponsive';
import { Button } from '@/components/ui/Button';
import { getStudentNotes, createNote, updateNote, deleteNote } from '@/services/database';
import { colors, spacing, typography } from '@/constants/theme';
import { StudentNote } from '@/types';
import { useRouter } from 'expo-router';

export default function NotesScreen() {
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const router = useRouter();
  const { isDashboard } = useResponsive();
  const isWebDashboard = Platform.OS === 'web' && isDashboard;
  const [notes, setNotes] = useState<StudentNote[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState<StudentNote | null>(null);
  const [title, setTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<string>('general');
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const categories = [
    { id: 'all', label: 'All Notes' },
    { id: 'highway_code', label: 'Highway Code' },
    { id: 'driving_tips', label: 'Driving Tips' },
    { id: 'vid_questions', label: 'VID Questions' },
    { id: 'general', label: 'General' },
  ];

  useEffect(() => {
    loadNotes();
  }, [selectedCategory, user]);

  const loadNotes = async () => {
    if (!user) return;
    
    try {
      const data = await getStudentNotes(user.id, selectedCategory);
      setNotes(data);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotes();
    setRefreshing(false);
  };

  const handleSaveNote = async () => {
    if (!title.trim() || !noteContent.trim()) {
      showAlert('Error', 'Please enter title and content');
      return;
    }

    if (!user) return;

    setSaving(true);
    try {
      if (editingNote) {
        await updateNote(editingNote.id, { title, content: noteContent, category: noteCategory as any });
        showAlert('Success', 'Note updated successfully');
      } else {
        await createNote({
          student_id: user.id,
          title,
          content: noteContent,
          category: noteCategory as any,
        });
        showAlert('Success', 'Note created successfully');
      }
      
      setIsCreating(false);
      setEditingNote(null);
      setTitle('');
      setNoteContent('');
      setNoteCategory('general');
      loadNotes();
    } catch (error: any) {
      showAlert('Error', error.message || 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleEditNote = (note: StudentNote) => {
    setEditingNote(note);
    setTitle(note.title);
    setNoteContent(note.content);
    setNoteCategory(note.category || 'general');
    setIsCreating(true);
  };

  const handleDeleteNote = (note: StudentNote) => {
    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm('Delete this note?') : true;
      if (!ok) return;
      deleteNote(note.id)
        .then(() => {
          showAlert('Success', 'Note deleted successfully');
          loadNotes();
        })
        .catch((error: any) => showAlert('Error', error.message || 'Failed to delete note'));
      return;
    }

    showAlert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNote(note.id);
            showAlert('Success', 'Note deleted successfully');
            loadNotes();
          } catch (error: any) {
            showAlert('Error', error.message || 'Failed to delete note');
          }
        },
      },
    ]);
  };

  const cancelEdit = () => {
    setIsCreating(false);
    setEditingNote(null);
    setTitle('');
    setNoteContent('');
    setNoteCategory('general');
  };

  const handleAddNew = () => {
    setEditingNote(null);
    setTitle('');
    setNoteContent('');
    setNoteCategory('general');
    setIsCreating(true);
  };

  if (isCreating) {
    return (
      <Screen edges={['top']}>
        <View style={styles.container}>
          <View style={styles.createHeader}>
            <Pressable onPress={cancelEdit} style={styles.backButton}>
              <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>
            <Text style={styles.createTitle}>
              {editingNote ? 'Edit Note' : 'Create Note'}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.createForm} showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categorySelector}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {categories.filter(c => c.id !== 'all').map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={[
                      styles.categoryOption,
                      noteCategory === cat.id && styles.categoryOptionActive,
                    ]}
                    onPress={() => setNoteCategory(cat.id)}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        noteCategory === cat.id && styles.categoryOptionTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="Enter note title"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Content</Text>
            <TextInput
              style={styles.contentInput}
              placeholder="Write your notes here..."
              placeholderTextColor={colors.textMuted}
              value={noteContent}
              onChangeText={setNoteContent}
              multiline
              textAlignVertical="top"
            />

            <Button
              title={editingNote ? 'Update Note' : 'Save Note'}
              onPress={handleSaveNote}
              loading={saving}
              style={styles.saveButton}
            />
          </ScrollView>
        </View>
      </Screen>
    );
  }

  const screenContent = (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>My Notes</Text>
            <Text style={styles.subtitle}>{notes.length} notes</Text>
          </View>
          <Pressable
            style={styles.addButton}
            onPress={() => setIsCreating(true)}
          >
            <MaterialIcons name="add" size={24} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.categoryBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryContent}
          >
            {categories.map((category) => (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id && styles.categoryTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {isWebDashboard ? (
          <View style={styles.content}>
          {notes.map((note) => (
            <View key={note.id} style={styles.noteCard}>
              <View style={styles.noteHeader}>
                <View style={styles.noteInfo}>
                  <Text style={styles.noteTitle}>{note.title}</Text>
                  <Text style={styles.noteDate}>
                    {new Date(note.updated_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.noteActions}>
                  <Pressable
                    onPress={() => handleEditNote(note)}
                    style={styles.actionButton}
                  >
                    <MaterialIcons name="edit" size={20} color={colors.primary} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteNote(note)}
                    style={styles.actionButton}
                  >
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </Pressable>
                </View>
              </View>
              {note.category && (
                <View style={styles.noteCategoryBadge}>
                  <Text style={styles.noteCategoryText}>
                    {categories.find(c => c.id === note.category)?.label}
                  </Text>
                </View>
              )}
              <Text style={styles.noteContent} numberOfLines={3}>
                {note.content}
              </Text>
            </View>
          ))}

          {notes.length === 0 && (
            <View style={styles.emptyState}>
              <MaterialIcons name="note" size={64} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No Notes Yet</Text>
              <Text style={styles.emptyText}>
                Create your first note to start organizing your study materials
              </Text>

              <View style={styles.emptyLinksRow}>
                <Pressable
                  onPress={() => router.push('/(student)/study' as any)}
                  style={({ pressed }) => [styles.emptyLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.emptyLinkText}>Open Study</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(student)/tests' as any)}
                  style={({ pressed }) => [styles.emptyLinkBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.emptyLinkText}>Take a Test</Text>
                </Pressable>
              </View>
            </View>
          )}
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
          >
            {notes.map((note) => (
              <View key={note.id} style={styles.noteCard}>
                <View style={styles.noteHeader}>
                  <View style={styles.noteInfo}>
                    <Text style={styles.noteTitle}>{note.title}</Text>
                    <Text style={styles.noteDate}>
                      {new Date(note.updated_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.noteActions}>
                    <Pressable
                      onPress={() => handleEditNote(note)}
                      style={styles.actionButton}
                    >
                      <MaterialIcons name="edit" size={20} color={colors.primary} />
                    </Pressable>
                    <Pressable
                      onPress={() => handleDeleteNote(note)}
                      style={styles.actionButton}
                    >
                      <MaterialIcons name="delete" size={20} color={colors.error} />
                    </Pressable>
                  </View>
                </View>
                {note.category && (
                  <View style={styles.noteCategoryBadge}>
                    <Text style={styles.noteCategoryText}>
                      {categories.find(c => c.id === note.category)?.label}
                    </Text>
                  </View>
                )}
                <Text style={styles.noteContent} numberOfLines={3}>
                  {note.content}
                </Text>
              </View>
            ))}

            {notes.length === 0 && (
              <View style={styles.emptyState}>
                <MaterialIcons name="note" size={64} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>No Notes Yet</Text>
                <Text style={styles.emptyText}>
                  Create your first note to start organizing your study materials
                </Text>

                <View style={styles.emptyLinksRow}>
                  <Pressable
                    onPress={() => router.push('/(student)/study' as any)}
                    style={({ pressed }) => [styles.emptyLinkBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.emptyLinkText}>Open Study</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push('/(student)/tests' as any)}
                    style={({ pressed }) => [styles.emptyLinkBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={styles.emptyLinkText}>Take a Test</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Screen>
  );

  return isDashboard ? <StudentWebShell title="Notes">{screenContent}</StudentWebShell> : screenContent;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.lg,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBar: {
    minHeight: 52,
    paddingVertical: spacing.sm,
  },
  categoryContent: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  noteCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  noteInfo: {
    flex: 1,
  },
  noteTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  noteDate: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  noteActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    padding: spacing.xs,
  },
  noteCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(220, 20, 60, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: spacing.sm,
  },
  noteCategoryText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  noteContent: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyLinksRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyLinkBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  emptyLinkText: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  createHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  createTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  createForm: {
    flex: 1,
    padding: spacing.lg,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  categorySelector: {
    marginBottom: spacing.md,
  },
  categoryOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  categoryOptionActive: {
    backgroundColor: colors.primary,
  },
  categoryOptionText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  categoryOptionTextActive: {
    color: colors.white,
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  contentInput: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    minHeight: 200,
    marginBottom: spacing.lg,
  },
  saveButton: {
    marginBottom: spacing.xl,
  },
});
