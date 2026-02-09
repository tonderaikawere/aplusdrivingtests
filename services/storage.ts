import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, TestAttempt, Note, Progress } from '@/types';

const KEYS = {
  USER: '@user',
  TEST_ATTEMPTS: '@test_attempts',
  NOTES: '@notes',
  PROGRESS: '@progress',
  ONBOARDED: '@onboarded',
  TERMS_ACCEPTED: '@terms_accepted',
};

// User Management
export const saveUser = async (user: User): Promise<void> => {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
};

export const getUser = async (): Promise<User | null> => {
  const data = await AsyncStorage.getItem(KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const clearUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(KEYS.USER);
};

// Onboarding
export const setOnboarded = async (): Promise<void> => {
  await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
};

export const isOnboarded = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(KEYS.ONBOARDED);
  return value === 'true';
};

export const setTermsAccepted = async (): Promise<void> => {
  await AsyncStorage.setItem(KEYS.TERMS_ACCEPTED, 'true');
};

export const areTermsAccepted = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(KEYS.TERMS_ACCEPTED);
  return value === 'true';
};

// Test Attempts
export const saveTestAttempt = async (attempt: TestAttempt): Promise<void> => {
  const attempts = await getTestAttempts();
  attempts.push(attempt);
  await AsyncStorage.setItem(KEYS.TEST_ATTEMPTS, JSON.stringify(attempts));
};

export const getTestAttempts = async (): Promise<TestAttempt[]> => {
  const data = await AsyncStorage.getItem(KEYS.TEST_ATTEMPTS);
  return data ? JSON.parse(data) : [];
};

// Note: TestAttempt now has student_id
export const getTestAttemptsByStudent = async (studentId: string): Promise<TestAttempt[]> => {
  const attempts = await getTestAttempts();
  return attempts.filter(a => a.student_id === studentId);
};

// Notes
export const saveNote = async (note: Note): Promise<void> => {
  const notes = await getNotes();
  const index = notes.findIndex(n => n.id === note.id);
  if (index >= 0) {
    notes[index] = note;
  } else {
    notes.push(note);
  }
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
};

export const getNotes = async (): Promise<Note[]> => {
  const data = await AsyncStorage.getItem(KEYS.NOTES);
  return data ? JSON.parse(data) : [];
};

export const getNotesByStudent = async (studentId: string): Promise<Note[]> => {
  const notes = await getNotes();
  return notes.filter(n => n.student_id === studentId);
};

export const deleteNote = async (noteId: string): Promise<void> => {
  const notes = await getNotes();
  const filtered = notes.filter(n => n.id !== noteId);
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(filtered));
};

// Progress
export const saveProgress = async (progress: Progress): Promise<void> => {
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
};

export const getProgress = async (): Promise<Progress | null> => {
  const data = await AsyncStorage.getItem(KEYS.PROGRESS);
  return data ? JSON.parse(data) : null;
};
