const KEYS = {
  SEEDED: '@backend_seeded_v6',
  STUDY_MATERIALS: '@backend_study_materials_v1',
  TESTS: '@backend_tests_v1',
  TEST_ATTEMPTS: '@backend_test_attempts_v1',
  STUDY_SESSIONS: '@backend_study_sessions_v1',
  VIDEO_TUTORIALS: '@backend_video_tutorials_v1',
  VIDEO_SESSIONS: '@backend_video_sessions_v1',
  ACTIVITY_EVENTS: '@backend_activity_events_v1',
  NOTES: '@backend_notes_v1',
  PROGRESS: '@backend_progress_v1',
};

export type BackendKeys = typeof KEYS;

export const backendKeys = KEYS;

export async function initBackend(): Promise<void> {
  return;
}

export async function resetBackend(): Promise<void> {
  return;
}
