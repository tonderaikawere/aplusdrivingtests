import {
  StudyMaterial,
  Test,
  TestQuestion,
  TestAttempt,
  StudentNote,
  StudentProgress,
  StudentAnswer,
  StudySession,
  VideoTutorial,
  VideoSession,
  ImageDiagram,
  ActivityEvent,
  ActivityEventType,
  Exercise,
  Lesson,
} from '@/types';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  orderBy,
  limit,
  collection,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { getBadgeTitle } from '@/constants/badges';

const COLLECTIONS = {
  studyMaterials: 'study_materials',
  tests: 'tests',
  testAttempts: 'test_attempts',
  testAttemptAnswers: 'test_attempt_answers',
  notes: 'notes',
  progress: 'progress',
  studySessions: 'study_sessions',
  videoTutorials: 'video_tutorials',
  videoSessions: 'video_sessions',
  imagesDiagrams: 'images_diagrams',
  activityEvents: 'activity_events',
  exercises: 'exercises',
  lessons: 'lessons',
} as const;

const toIsoString = (value: any): string => {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (value?.toDate && typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }
  return new Date().toISOString();
};

const stripUndefined = <T,>(value: T): T => {
  if (value === undefined) return value;
  if (value === null) return value;
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as any;
  }
  if (typeof value === 'object') {
    const out: any = {};
    for (const [k, v] of Object.entries(value as any)) {
      if (v === undefined) continue;
      out[k] = stripUndefined(v);
    }
    return out;
  }
  return value;
};

const newId = (): string => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const addMonths = (date: Date, months: number) => {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + months);
  return d;
};

const makeAccessCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 10; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
};

const getStudentRef = async (uid: string) => {
  return doc(db, 'students', uid);
};

export const getStudentAccessStatus = async (uid: string) => {
  const ref = await getStudentRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { exists: false, active: false, locked: true, activated: false };
  const data: any = snap.data() || {};
  const locked = data.access_locked === true;
  const activated = data.access_activated === true;
  const codeRef = typeof data.access_code_ref === 'string' ? data.access_code_ref : null;
  const expiresAt = data.access_expires_at?.toDate ? data.access_expires_at.toDate() : (data.access_expires_at instanceof Date ? data.access_expires_at : null);
  const active = !!expiresAt && expiresAt.getTime() > Date.now() && !locked && activated;
  return { exists: true, active, locked, activated, expiresAt, codeRef };
};

export const adminSetStudentLocked = async (input: { student_uid: string; locked: boolean }) => {
  const studentRef = await getStudentRef(input.student_uid);
  await setDoc(
    studentRef,
    {
      access_locked: input.locked === true,
      updated_at: new Date(),
    } as any,
    { merge: true }
  );
};

export const activateStudentAccessByCode = async (uid: string, code: string) => {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) throw new Error('Student ID is required');

  const codeRef = doc(db, 'access_codes', normalized);
  const codeSnap = await getDoc(codeRef);
  if (!codeSnap.exists()) throw new Error('Invalid Student ID');
  const codeData: any = codeSnap.data() || {};
  if (codeData.student_uid !== uid) throw new Error('Student ID does not match your account');
  if (codeData.locked === true) throw new Error('Access is locked. Contact admin.');
  const codeExpiresAt = codeData.expires_at?.toDate ? codeData.expires_at.toDate() : null;
  if (!codeExpiresAt || codeExpiresAt.getTime() <= Date.now()) throw new Error('Student ID expired. Contact admin.');

  const studentRef = await getStudentRef(uid);
  await setDoc(
    studentRef,
    {
      access_activated: true,
      access_code_ref: normalized,
      access_activated_at: new Date(),
    } as any,
    { merge: true }
  );
};

export const adminSetStudentAccess = async (input: { student_uid: string; months: number; locked?: boolean; code?: string }) => {
  const months = Math.max(1, Math.min(12, Number(input.months) || 1));
  const locked = input.locked === true;
  const code = (input.code ? String(input.code).trim().toUpperCase() : '') || makeAccessCode();

  const expiresAt = addMonths(new Date(), months);

  let studentEmail: string | null = null;
  let studentFullName: string | null = null;
  try {
    const studentRef = await getStudentRef(input.student_uid);
    const snap = await getDoc(studentRef);
    if (snap.exists()) {
      const data: any = snap.data() || {};
      studentEmail = data.email ?? null;
      studentFullName = data.full_name ?? null;
    }
  } catch {
    // ignore lookup errors
  }

  await setDoc(
    doc(db, 'access_codes', code),
    stripUndefined(
      {
        code,
        student_uid: input.student_uid,
        student_email: studentEmail,
        student_full_name: studentFullName,
        expires_at: expiresAt,
        locked,
        updated_at: new Date(),
      } as any
    ),
    { merge: true }
  );

  const studentRef = await getStudentRef(input.student_uid);
  await setDoc(
    studentRef,
    {
      access_expires_at: expiresAt,
      access_locked: locked,
      access_code_ref: code,
    } as any,
    { merge: true }
  );

  return { code, expiresAt };
};

export const exportBackendData = async () => {
  return {
    keys: {},
    exported_at: new Date().toISOString(),
  };
};

export const importBackendData = async (_payload: any) => {
  return;
};

// Images & Diagrams
export const getImagesDiagrams = async () => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.imagesDiagrams), orderBy('title', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as ImageDiagram[];
};

export const getImageDiagramById = async (id: string) => {
  const snap = await getDoc(doc(db, COLLECTIONS.imagesDiagrams, id));
  if (!snap.exists()) throw new Error('Image/diagram not found');
  return { id: snap.id, ...(snap.data() as any) } as ImageDiagram;
};

export const upsertImageDiagram = async (input: Partial<ImageDiagram> & Pick<ImageDiagram, 'title' | 'image_url'>) => {
  const now = new Date().toISOString();
  const id = input.id || newId();
  const toSave: ImageDiagram = {
    id,
    title: input.title,
    image_url: input.image_url,
    description: input.description,
    category: input.category,
    created_at: input.created_at || now,
    updated_at: now,
  };
  await setDoc(doc(db, COLLECTIONS.imagesDiagrams, id), stripUndefined(toSave) as any, { merge: true });
  return toSave;
};

export const deleteImageDiagram = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.imagesDiagrams, id));
};

// Study Sessions
export const getStudySessions = async () => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.studySessions), orderBy('ended_at', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as StudySession[];
};

export const getStudentStudySessions = async (studentId: string) => {
  const sessions = await getStudySessions();
  return sessions
    .filter((s) => s.student_id === studentId)
    .sort((a, b) => new Date(b.ended_at).getTime() - new Date(a.ended_at).getTime());
};

export const getAllStudySessions = async () => {
  const sessions = await getStudySessions();
  return sessions.sort((a, b) => new Date(b.ended_at).getTime() - new Date(a.ended_at).getTime());
};

export const startStudySession = async (input: { student_id: string; material_id: string; started_at?: string }) => {
  const now = new Date().toISOString();
  const startedAt = input.started_at || now;
  const id = `ss-${newId()}`;
  const session: StudySession = {
    id,
    student_id: input.student_id,
    material_id: input.material_id,
    started_at: startedAt,
    ended_at: startedAt,
    duration_seconds: 0,
  };
  await setDoc(doc(db, COLLECTIONS.studySessions, id), session, { merge: true });
  await addActivityEvent({
    type: 'material_opened',
    student_id: input.student_id,
    material_id: input.material_id,
  });
  return session;
};

export const endStudySession = async (sessionId: string, endedAt?: string) => {
  const ref = doc(db, COLLECTIONS.studySessions, sessionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const existing = { id: snap.id, ...(snap.data() as any) } as StudySession;
  const end = endedAt || new Date().toISOString();
  const start = existing.started_at;
  const durationSeconds = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 1000));

  const updated = {
    ...existing,
    ended_at: end,
    duration_seconds: durationSeconds,
  };
  await setDoc(ref, updated as any, { merge: true });
  await addActivityEvent({
    type: 'material_closed',
    student_id: existing.student_id,
    material_id: existing.material_id,
    meta: { duration_seconds: durationSeconds },
  });
  return updated;
};

// Video Tutorials
export const getVideoTutorials = async () => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.videoTutorials), orderBy('title', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as VideoTutorial[];
};

export const getVideoTutorialById = async (id: string) => {
  const snap = await getDoc(doc(db, COLLECTIONS.videoTutorials, id));
  if (!snap.exists()) throw new Error('Video tutorial not found');
  return { id: snap.id, ...(snap.data() as any) } as VideoTutorial;
};

export const upsertVideoTutorial = async (input: Partial<VideoTutorial> & Pick<VideoTutorial, 'title' | 'url'>) => {
  const now = new Date().toISOString();
  const id = input.id || newId();
  const toSave: VideoTutorial = {
    id,
    title: input.title,
    url: input.url,
    description: input.description,
    category: input.category,
    created_at: input.created_at || now,
    updated_at: now,
  };
  await setDoc(doc(db, COLLECTIONS.videoTutorials, id), stripUndefined(toSave) as any, { merge: true });
  return toSave;
};

export const deleteVideoTutorial = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.videoTutorials, id));
};

export const startVideoSession = async (input: { student_id: string; tutorial_id: string; started_at?: string }) => {
  const now = new Date().toISOString();
  const startedAt = input.started_at || now;
  const id = `vs-${newId()}`;
  const session: VideoSession = {
    id,
    student_id: input.student_id,
    tutorial_id: input.tutorial_id,
    started_at: startedAt,
    ended_at: startedAt,
    duration_seconds: 0,
  };
  await setDoc(doc(db, COLLECTIONS.videoSessions, id), session as any, { merge: true });
  await addActivityEvent({
    type: 'video_opened',
    student_id: input.student_id,
    tutorial_id: input.tutorial_id,
  });
  return session;
};

export const endVideoSession = async (sessionId: string, endedAt?: string) => {
  const ref = doc(db, COLLECTIONS.videoSessions, sessionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = { id: snap.id, ...(snap.data() as any) } as VideoSession;

  const end = endedAt || new Date().toISOString();
  const start = existing.started_at;
  const durationSeconds = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 1000));

  const updated = {
    ...existing,
    ended_at: end,
    duration_seconds: durationSeconds,
  };
  await setDoc(ref, updated as any, { merge: true });
  await addActivityEvent({
    type: 'video_closed',
    student_id: existing.student_id,
    tutorial_id: existing.tutorial_id,
    meta: { duration_seconds: durationSeconds },
  });
  return updated;
};

export const getStudentVideoSessions = async (studentId: string) => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.videoSessions), where('student_id', '==', studentId)));
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as VideoSession[];
  items.sort((a: any, b: any) => {
    const da = a?.ended_at ? new Date(a.ended_at).getTime() : 0;
    const dbb = b?.ended_at ? new Date(b.ended_at).getTime() : 0;
    return dbb - da;
  });
  return items;
};

export const getAllVideoSessions = async () => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.videoSessions), orderBy('ended_at', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as VideoSession[];
};

// Activity Events
export const addActivityEvent = async (input: Omit<ActivityEvent, 'id' | 'created_at'> & { type: ActivityEventType }) => {
  const now = new Date().toISOString();
  const event: ActivityEvent = {
    id: `ev-${newId()}`,
    type: input.type,
    created_at: now,
    student_id: input.student_id,
    test_id: input.test_id,
    attempt_id: input.attempt_id,
    material_id: input.material_id,
    tutorial_id: input.tutorial_id,
    meta: input.meta,
  };
  await setDoc(doc(db, COLLECTIONS.activityEvents, event.id), stripUndefined(event) as any, { merge: true });
  return event;
};

export const getActivityEvents = async (opts?: { studentId?: string; limit?: number }) => {
  const hasStudent = !!opts?.studentId;
  const hasLimit = typeof opts?.limit === 'number';

  // NOTE: Firestore requires a composite index for where(student_id==X)+orderBy(created_at).
  // To avoid runtime crashes for new projects, fetch without orderBy and sort client-side.
  const base = hasStudent
    ? query(collection(db, COLLECTIONS.activityEvents), where('student_id', '==', opts!.studentId))
    : query(collection(db, COLLECTIONS.activityEvents), orderBy('created_at', 'desc'));

  const snap = await getDocs(base);
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as ActivityEvent[];

  if (hasStudent) {
    items.sort((a: any, b: any) => {
      const da = a?.created_at ? new Date(a.created_at).getTime() : 0;
      const dbb = b?.created_at ? new Date(b.created_at).getTime() : 0;
      return dbb - da;
    });
  }

  return hasLimit ? items.slice(0, Math.max(0, opts!.limit as number)) : items;
};

// Study Materials
export const getStudyMaterials = async (category?: string) => {
  const base = category && category !== 'all'
    ? query(collection(db, COLLECTIONS.studyMaterials), where('category', '==', category), orderBy('order_index', 'asc'))
    : query(collection(db, COLLECTIONS.studyMaterials), orderBy('order_index', 'asc'));
  const snap = await getDocs(base);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as StudyMaterial[];
};

export const getStudyMaterialById = async (id: string) => {
  const snap = await getDoc(doc(db, COLLECTIONS.studyMaterials, id));
  if (!snap.exists()) throw new Error('Study material not found');
  return { id: snap.id, ...(snap.data() as any) } as StudyMaterial;
};

export const upsertStudyMaterial = async (material: Partial<StudyMaterial> & Pick<StudyMaterial, 'title' | 'category' | 'content'>) => {
  const now = new Date().toISOString();
  const toSave: StudyMaterial = {
    id: material.id || `sm-${newId()}`,
    title: material.title,
    category: material.category,
    content: material.content,
    order_index: material.order_index ?? 0,
    created_at: material.created_at || now,
    updated_at: now,
  };

  await setDoc(doc(db, COLLECTIONS.studyMaterials, toSave.id), stripUndefined(toSave) as any, { merge: true });
  return toSave;
};

export const deleteStudyMaterial = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.studyMaterials, id));
};

// Tests
export const getTests = async (testType?: 'practice' | 'exam') => {
  let snap;
  try {
    snap = await getDocs(query(collection(db, COLLECTIONS.tests), orderBy('order_index', 'asc')));
  } catch {
    // Some environments can fail if order_index is missing or indexes are misconfigured.
    // Fallback to an unordered fetch so the student app still works.
    snap = await getDocs(collection(db, COLLECTIONS.tests));
  }
  // Ensure Firestore doc id always wins even if the document stores its own `id` field.
  const all = snap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
  const active = all.filter((t) => t.is_active !== false);
  const filtered = testType
    ? active.filter((t) => {
        const rawType = typeof t.test_type === 'string' ? t.test_type.trim().toLowerCase() : '';
        const timeLimitNum = typeof t.time_limit === 'number' ? t.time_limit : Number(t.time_limit);

        // Default behavior:
        // - If explicitly marked practice, treat as practice.
        // - Otherwise treat as exam.
        // This avoids accidentally hiding tests when admin did not set test_type/time_limit.
        const effectiveType: 'practice' | 'exam' = rawType === 'practice' ? 'practice' : 'exam';

        // If testType is exam, also accept "exam-like" tests with a time limit.
        // (kept for backwards compatibility with older docs that did not store test_type)
        if (testType === 'exam') {
          if (effectiveType === 'exam') return true;
          return Number.isFinite(timeLimitNum) && timeLimitNum > 0;
        }

        return effectiveType === testType;
      })
    : active;
  return filtered.map((t) => {
    const count = Array.isArray(t.questions) ? t.questions.length : 0;
    return { ...t, test_questions: [{ count }] };
  });
};

const normalizeTestQuestions = (raw: any): TestQuestion[] => {
  const pickText = (v: any) => {
    if (typeof v === 'string') return v;
    if (v && typeof v === 'object') {
      if (typeof (v as any).text === 'string') return (v as any).text;
      if (typeof (v as any).value === 'string') return (v as any).value;
      if (typeof (v as any).label === 'string') return (v as any).label;
      if (typeof (v as any).option === 'string') return (v as any).option;

      for (const val of Object.values(v as any)) {
        if (typeof val === 'string' && val.trim().length > 0) return val;
      }
    }
    return '';
  };

  const letterToIndex = (v: string) => {
    const t = String(v || '').trim().toUpperCase();
    if (t === 'A') return 0;
    if (t === 'B') return 1;
    if (t === 'C') return 2;
    if (t === 'D') return 3;
    return 0;
  };

  const base: any[] = Array.isArray(raw) ? raw : [];
  return base.map((q, idx) => {
    const id = String(q?.id || q?.question_id || q?.questionId || `q-${idx + 1}`);

    const question_text = String(
      pickText(q?.question_text) ||
        pickText(q?.questionText) ||
        pickText(q?.question) ||
        pickText(q?.text) ||
        pickText(q?.prompt) ||
        ''
    );

    const legacyOptions = [
      q?.option_a,
      q?.option_b,
      q?.option_c,
      q?.option_d,
      q?.optionA,
      q?.optionB,
      q?.optionC,
      q?.optionD,
      q?.answer_a,
      q?.answer_b,
      q?.answer_c,
      q?.answer_d,
      q?.answerA,
      q?.answerB,
      q?.answerC,
      q?.answerD,
    ].filter((x) => typeof x === 'string' || typeof x === 'number');

    const optionMap = q?.options_map || q?.optionsMap || q?.options_obj || q?.optionsObj || q?.options_object || q?.optionsObject;
    const mapOptions =
      optionMap && typeof optionMap === 'object' && !Array.isArray(optionMap)
        ? Object.entries(optionMap)
            .sort(([a], [b]) => String(a).localeCompare(String(b)))
            .map(([, v]) => v)
        : [];

    const rawOptions =
      (Array.isArray(q?.options) ? q.options : null) ||
      (Array.isArray(q?.answers) ? q.answers : null) ||
      (Array.isArray(q?.choices) ? q.choices : null) ||
      (mapOptions.length ? mapOptions : null) ||
      (legacyOptions.length ? legacyOptions : []) ||
      [];

    let options = rawOptions.map((o: any) => String(pickText(o) ?? '').trim());
    options = options.slice(0, 3);

    const rawCorrect = q?.correct_answer ?? q?.correctAnswer ?? q?.correctIndex ?? q?.correct_option ?? q?.correctOption;
    const correct_answer =
      typeof rawCorrect === 'number'
        ? rawCorrect
        : typeof rawCorrect === 'string'
          ? /^\d+$/.test(rawCorrect.trim())
            ? Number(rawCorrect.trim())
            : letterToIndex(rawCorrect)
          : 0;

    const image_url = typeof q?.image_url === 'string' ? q.image_url : typeof q?.imageUrl === 'string' ? q.imageUrl : undefined;
    const explanation = typeof q?.explanation === 'string' ? q.explanation : typeof q?.explain === 'string' ? q.explain : undefined;

    return {
      id,
      question_text,
      options,
      correct_answer: Math.max(0, Math.min((options.length ? options.length - 1 : 0) as any, Number(correct_answer) || 0)),
      image_url,
      explanation,
    } as TestQuestion;
  });
};

export const getTestById = async (id: string) => {
  const snap = await getDoc(doc(db, COLLECTIONS.tests, id));
  if (!snap.exists()) throw new Error('Test not found');
  const test = snap.data() as any;
  return {
    id: snap.id,
    title: test.title,
    description: test.description,
    category: test.category,
    test_type: test.test_type,
    order_index: test.order_index,
    time_limit: test.time_limit,
    passing_score: test.passing_score,
    is_active: test.is_active,
    created_at: toIsoString(test.created_at),
    updated_at: toIsoString(test.updated_at),
    questions: normalizeTestQuestions(test.questions || []),
  } as Test;
};

export const upsertTest = async (test: Partial<Test> & Pick<Test, 'title' | 'description' | 'category' | 'passing_score'>) => {
  const now = new Date().toISOString();
  const normalizedQuestions = normalizeTestQuestions(Array.isArray(test.questions) ? test.questions : []);
  const docId = String(test.id || `test-${newId()}`);
  const toSave = {
    id: docId,
    title: test.title,
    description: test.description,
    category: test.category,
    passing_score: test.passing_score,
    time_limit: test.time_limit,
    test_type: test.test_type || (test.time_limit ? 'exam' : 'practice'),
    order_index: typeof test.order_index === 'number' ? test.order_index : (Number(test.order_index) || 0),
    is_active: test.is_active ?? true,
    questions: normalizedQuestions,
    created_at: test.created_at || now,
    updated_at: now,
  };

  await setDoc(doc(db, COLLECTIONS.tests, docId), stripUndefined(toSave) as any, { merge: true });
  return toSave as Test;
};

export const deleteTest = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.tests, id));
};

// Exercises
export const getExercises = async () => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.exercises), orderBy('order_index', 'asc')));

  const rows = snap.docs
    .map((d) => {
      const data: any = d.data() as any;
      return { ...(data || {}), id: d.id };
    })
    .filter((e) => e.is_active !== false)
    .map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      image_url: e.image_url,
      order_index: e.order_index,
      is_active: e.is_active,
      created_at: toIsoString(e.created_at),
      updated_at: toIsoString(e.updated_at),
    })) as Exercise[];

  const unique = new Map<string, Exercise>();
  for (const r of rows) unique.set(r.id, r);
  return Array.from(unique.values());
};

export const getExerciseById = async (id: string) => {
  const snap = await getDoc(doc(db, COLLECTIONS.exercises, id));
  if (!snap.exists()) throw new Error('Exercise not found');
  const e: any = snap.data() || {};
  return {
    id: snap.id,
    title: e.title,
    description: e.description,
    image_url: e.image_url,
    order_index: e.order_index,
    is_active: e.is_active,
    created_at: toIsoString(e.created_at),
    updated_at: toIsoString(e.updated_at),
  } as Exercise;
};

export const upsertExercise = async (exercise: Partial<Exercise> & Pick<Exercise, 'title'>) => {
  const now = new Date().toISOString();
  const toSave = {
    id: exercise.id || `ex-${newId()}`,
    title: exercise.title,
    description: exercise.description,
    image_url: exercise.image_url,
    order_index: typeof exercise.order_index === 'number' ? exercise.order_index : (Number(exercise.order_index) || 0),
    is_active: exercise.is_active ?? true,
    created_at: exercise.created_at || now,
    updated_at: now,
  };

  await setDoc(doc(db, COLLECTIONS.exercises, toSave.id), stripUndefined(toSave) as any, { merge: true });
  return toSave as Exercise;
};

export const deleteExercise = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.exercises, id));
};

// Lessons
export const getLessonsByExercise = async (exerciseId: string) => {
  let docs: Array<{ id: string; [key: string]: any }> = [];

  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTIONS.lessons),
        where('exercise_id', '==', exerciseId),
        orderBy('order_index', 'asc')
      )
    );
    docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  } catch (e: any) {
    const msg = String(e?.message || e);
    const needsIndex = msg.toLowerCase().includes('requires an index');

    if (!needsIndex) throw e;

    const snap = await getDocs(
      query(collection(db, COLLECTIONS.lessons), where('exercise_id', '==', exerciseId))
    );

    docs = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }))
      .sort((a, b) => {
        const ao = typeof a.order_index === 'number' ? a.order_index : Number(a.order_index) || 0;
        const bo = typeof b.order_index === 'number' ? b.order_index : Number(b.order_index) || 0;
        return ao - bo;
      });
  }

  return docs
    .filter((l) => l.is_active !== false)
    .map((l) => ({
      id: l.id,
      exercise_id: l.exercise_id,
      title: l.title,
      content: l.content || '',
      order_index: l.order_index,
      is_active: l.is_active,
      created_at: toIsoString(l.created_at),
      updated_at: toIsoString(l.updated_at),
    })) as Lesson[];
};

export const upsertLesson = async (lesson: Partial<Lesson> & Pick<Lesson, 'exercise_id' | 'title' | 'content'>) => {
  const now = new Date().toISOString();
  const toSave = {
    id: lesson.id || `ls-${newId()}`,
    exercise_id: lesson.exercise_id,
    title: lesson.title,
    content: lesson.content,
    order_index: typeof lesson.order_index === 'number' ? lesson.order_index : (Number(lesson.order_index) || 0),
    is_active: lesson.is_active ?? true,
    created_at: lesson.created_at || now,
    updated_at: now,
  };

  await setDoc(doc(db, COLLECTIONS.lessons, toSave.id), stripUndefined(toSave) as any, { merge: true });
  return toSave as Lesson;
};

export const deleteLesson = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.lessons, id));
};

export const getTestQuestions = async (testId: string) => {
  const test = await getTestById(testId);
  return (test.questions || []) as TestQuestion[];
};

// Test Attempts
export const createTestAttempt = async (attempt: Omit<TestAttempt, 'id'>) => {
  const now = new Date().toISOString();
  const toSave: TestAttempt = {
    id: newId(),
    student_id: attempt.student_id,
    test_id: attempt.test_id,
    score: attempt.score,
    total_questions: attempt.total_questions,
    correct_answers: attempt.correct_answers,
    time_taken: attempt.time_taken,
    passed: attempt.passed,
    started_at: attempt.started_at || now,
    completed_at: attempt.completed_at || now,
  };

  await setDoc(doc(db, COLLECTIONS.testAttempts, toSave.id), stripUndefined(toSave) as any, { merge: true });
  await recomputeAndPersistProgress(attempt.student_id);
  return toSave;
};

export const saveTestAttempt = async (attempt: any) => {
  const now = new Date().toISOString();
  const toSave = {
    id: attempt.id || newId(),
    ...attempt,
    completed_at: attempt.completed_at || now,
    started_at: attempt.started_at || attempt.completed_at || now,
  };

  await setDoc(doc(db, COLLECTIONS.testAttempts, toSave.id), stripUndefined(toSave) as any, { merge: true });
  if (toSave.student_id) {
    await recomputeAndPersistProgress(toSave.student_id);
  }
  return toSave;
};

export const saveStudentAnswer = async (answer: Omit<StudentAnswer, 'id' | 'created_at'>) => {
  const now = new Date().toISOString();
  const id = newId();
  await setDoc(doc(db, COLLECTIONS.testAttemptAnswers, id), { id, ...answer, created_at: now } as any, { merge: true });
};

export const getTestAttempts = async (studentId: string, testId?: string) => {
  const base = testId
    ? query(collection(db, COLLECTIONS.testAttempts), where('student_id', '==', studentId), where('test_id', '==', testId))
    : query(collection(db, COLLECTIONS.testAttempts), where('student_id', '==', studentId));

  const [attemptsSnap, testsSnap] = await Promise.all([
    getDocs(base),
    getDocs(query(collection(db, COLLECTIONS.tests))),
  ]);

  const testsById = new Map<string, any>(testsSnap.docs.map((d) => [d.id, d.data()]));
  const rows = attemptsSnap.docs.map((d) => {
    const a = { id: d.id, ...(d.data() as any) } as any;
    return {
      ...a,
      tests: a.test_id ? { title: testsById.get(a.test_id)?.title, category: testsById.get(a.test_id)?.category } : undefined,
    };
  });

  rows.sort((a: any, b: any) => {
    const at = a?.completed_at ? new Date(a.completed_at).getTime() : 0;
    const bt = b?.completed_at ? new Date(b.completed_at).getTime() : 0;
    return bt - at;
  });

  return rows;
};

export const getAllTestAttempts = async (testId?: string) => {
  const base = testId
    ? query(collection(db, COLLECTIONS.testAttempts), where('test_id', '==', testId))
    : query(collection(db, COLLECTIONS.testAttempts));
  const snap = await getDocs(base);
  const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  rows.sort((a: any, b: any) => {
    const at = a?.completed_at ? new Date(a.completed_at).getTime() : 0;
    const bt = b?.completed_at ? new Date(b.completed_at).getTime() : 0;
    return bt - at;
  });
  return rows;
};

export const getAttemptDetails = async (attemptId: string) => {
  const snap = await getDocs(query(collection(db, COLLECTIONS.testAttemptAnswers), where('attempt_id', '==', attemptId)));
  const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  rows.sort((a: any, b: any) => {
    const at = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const bt = b?.created_at ? new Date(b.created_at).getTime() : 0;
    return at - bt;
  });
  return rows;
};

// Student Notes
export const getStudentNotes = async (studentId: string, category?: string) => {
  const base = category && category !== 'all'
    ? query(
        collection(db, COLLECTIONS.notes),
        where('student_id', '==', studentId),
        where('category', '==', category)
      )
    : query(collection(db, COLLECTIONS.notes), where('student_id', '==', studentId));
  const snap = await getDocs(base);
  const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as StudentNote[];
  rows.sort((a: any, b: any) => {
    const at = a?.updated_at ? new Date(a.updated_at).getTime() : 0;
    const bt = b?.updated_at ? new Date(b.updated_at).getTime() : 0;
    return bt - at;
  });
  return rows;
};

export const createNote = async (note: Omit<StudentNote, 'id' | 'created_at' | 'updated_at'>) => {
  const now = new Date().toISOString();
  const newNote: StudentNote = {
    id: newId(),
    student_id: note.student_id,
    title: note.title,
    content: note.content,
    category: note.category,
    created_at: now,
    updated_at: now,
  };
  await setDoc(doc(db, COLLECTIONS.notes, newNote.id), newNote as any, { merge: true });
  return newNote;
};

export const updateNote = async (id: string, updates: Partial<StudentNote>) => {
  const now = new Date().toISOString();
  const ref = doc(db, COLLECTIONS.notes, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('Note not found');
  const next = { ...(snap.data() as any), ...updates, updated_at: now };
  await setDoc(ref, next as any, { merge: true });
  return { id, ...(next as any) } as StudentNote;
};

export const deleteNote = async (id: string) => {
  await deleteDoc(doc(db, COLLECTIONS.notes, id));
};

// Student Progress
export const getStudentProgress = async (studentId: string) => {
  const progressId = `progress-${studentId}`;
  const snap = await getDoc(doc(db, COLLECTIONS.progress, progressId));
  if (snap.exists()) return { id: snap.id, ...(snap.data() as any) } as StudentProgress;
  return await recomputeAndPersistProgress(studentId);
};

// Admin Functions
export const getAllStudents = async () => {
  const snap = await getDocs(collection(db, 'students'));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
};

export const getStudentStats = async (studentId: string) => {
  const [progress, attempts, sessions] = await Promise.all([
    getStudentProgress(studentId),
    getTestAttempts(studentId),
    getStudentStudySessions(studentId),
  ]);

  return {
    progress,
    attempts,
    totalAttempts: attempts?.length || 0,
    passedAttempts: attempts?.filter((a) => a.passed).length || 0,
    averageScore: attempts?.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / (attempts?.length || 1) || 0,
    studySessions: sessions,
  };
};

export const resetStudentData = async (studentId: string) => {
  const [attemptsSnap, notesSnap, sessionsSnap, videoSessionsSnap, eventsSnap] = await Promise.all([
    getDocs(query(collection(db, COLLECTIONS.testAttempts), where('student_id', '==', studentId))),
    getDocs(query(collection(db, COLLECTIONS.notes), where('student_id', '==', studentId))),
    getDocs(query(collection(db, COLLECTIONS.studySessions), where('student_id', '==', studentId))),
    getDocs(query(collection(db, COLLECTIONS.videoSessions), where('student_id', '==', studentId))),
    getDocs(query(collection(db, COLLECTIONS.activityEvents), where('student_id', '==', studentId))),
  ]);

  await Promise.all([
    ...attemptsSnap.docs.map((d) => deleteDoc(d.ref)),
    ...notesSnap.docs.map((d) => deleteDoc(d.ref)),
    ...sessionsSnap.docs.map((d) => deleteDoc(d.ref)),
    ...videoSessionsSnap.docs.map((d) => deleteDoc(d.ref)),
    ...eventsSnap.docs.map((d) => deleteDoc(d.ref)),
    deleteDoc(doc(db, COLLECTIONS.progress, `progress-${studentId}`)).catch(() => undefined),
  ]);
};

export const getAdminOverviewStats = async () => {
  const [materialsSnap, testsSnap, attemptsSnap, sessionsSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.studyMaterials)),
    getDocs(collection(db, COLLECTIONS.tests)),
    getDocs(collection(db, COLLECTIONS.testAttempts)),
    getDocs(collection(db, COLLECTIONS.studySessions)),
  ]);

  const materials = materialsSnap.docs.map((d) => d.data());
  const tests = testsSnap.docs.map((d) => d.data());
  const attempts = attemptsSnap.docs.map((d) => d.data());
  const sessions = sessionsSnap.docs.map((d) => d.data());

  const activeTests = tests.filter((t) => t.is_active !== false);
  const passRate = attempts.length ? attempts.filter((a) => !!a.passed).length / attempts.length : 0;

  const attemptSeconds = attempts.reduce((sum, a) => sum + (typeof a.time_taken === 'number' ? a.time_taken : 0), 0);
  const sessionSeconds = sessions.reduce((sum, s) => sum + (typeof s.duration_seconds === 'number' ? s.duration_seconds : 0), 0);
  const totalStudySeconds = attemptSeconds + sessionSeconds;

  return {
    materialsCount: materials.length,
    activeTestsCount: activeTests.length,
    attemptsCount: attempts.length,
    passRate,
    totalStudySeconds,
  };
};

const recomputeAndPersistProgress = async (studentId: string): Promise<StudentProgress> => {
  const attemptsSnap = await getDocs(query(collection(db, COLLECTIONS.testAttempts), where('student_id', '==', studentId)));
  const mine = attemptsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  const total = mine.length;
  const passedUniqueTestIds = new Set(
    mine
      .filter((a) => {
        if (!a) return false;
        const score = Number((a as any).score) || 0;
        return !!(a as any).passed && score >= 80;
      })
      .map((a) => String((a as any).test_id || ''))
      .filter((id) => id.length > 0)
  );
  const passed = passedUniqueTestIds.size;
  const avg = total ? mine.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / total : 0;
  const now = new Date().toISOString();

  const badge_level = Math.max(0, Math.min(16, passed));

  const progress: StudentProgress = {
    id: `progress-${studentId}`,
    student_id: studentId,
    total_tests_taken: total,
    total_tests_passed: passed,
    average_score: Number(avg.toFixed(2)),
    study_streak_days: 0,
    last_study_date: mine.length ? mine.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime())[0]?.completed_at : undefined,
    badge_level,
    badge_title: badge_level ? getBadgeTitle(badge_level) : undefined,
    updated_at: now,
  };

  await setDoc(doc(db, COLLECTIONS.progress, progress.id), stripUndefined(progress) as any, { merge: true });
  return progress;
};
