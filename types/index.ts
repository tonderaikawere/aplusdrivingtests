export interface User {
  id: string;
  email: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
  role: 'student' | 'admin';
  phone?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  category: 'highway_code' | 'driving_tips' | 'vid_questions';
  content: string;
  order_index?: number;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  question_text: string;
  options: string[];
  correct_answer: number;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  image_url?: string;
  explanation?: string;
  // Aliases for compatibility if needed, but better to enforce one.
  // We will enforce snake_case.
}
// Alias for database.ts compatibility
export type TestQuestion = Question;

export interface Test {
  id: string;
  title: string;
  description: string;
  category: 'highway_code' | 'driving_tips' | 'vid_questions' | 'mixed' | 'road_signs';
  test_type?: 'practice' | 'exam';
  order_index?: number;
  questions?: Question[];
  time_limit?: number;
  passing_score: number;
  is_active?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface TestAttempt {
  id: string;
  student_id: string;
  test_id: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  time_taken?: number;
  passed: boolean;
  started_at: string;
  completed_at: string;
}

export interface StudentAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: number;
  is_correct: boolean;
  created_at: string;
}

export interface Note {
  id: string;
  student_id: string;
  title: string;
  content: string;
  category?: 'highway_code' | 'driving_tips' | 'vid_questions' | 'general';
  created_at: string;
  updated_at: string;
}
// Alias
export type StudentNote = Note;

export interface StudySession {
  id: string;
  student_id: string;
  material_id: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
}

export interface VideoTutorial {
  id: string;
  title: string;
  description?: string;
  category?: string;
  url: string;
  created_at: string;
  updated_at: string;
}

export interface VideoSession {
  id: string;
  student_id: string;
  tutorial_id: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
}

export interface ImageDiagram {
  id: string;
  title: string;
  description?: string;
  category?: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
  order_index?: number;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: string;
  exercise_id: string;
  title: string;
  content: string;
  image_url?: string;
  order_index?: number;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export type ActivityEventType =
  | 'test_started'
  | 'test_submitted'
  | 'test_timeout'
  | 'material_opened'
  | 'material_closed'
  | 'video_opened'
  | 'video_closed'
  | 'user_created';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  created_at: string;
  student_id?: string;
  test_id?: string;
  attempt_id?: string;
  material_id?: string;
  tutorial_id?: string;
  meta?: Record<string, any>;
}


export interface Progress {
  id: string;
  student_id: string;
  total_tests_taken: number;
  total_tests_passed: number;
  average_score: number;
  study_streak_days: number;
  last_study_date?: string;
  badge_level?: number;
  badge_title?: string;
  badges?: string[];
  updated_at: string;
}
// Alias
export type StudentProgress = Progress;
