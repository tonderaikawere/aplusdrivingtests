import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { auth, db, functions } from '@/services/firebaseConfig';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import type { AuthUser, AuthResult, LogoutResult, SignUpResult, SendOTPResult, GoogleSignInResult } from '../types';

const buildDefaultProgress = (studentId: string) => {
  const now = new Date().toISOString();
  return {
    id: `progress-${studentId}`,
    student_id: studentId,
    total_tests_taken: 0,
    total_tests_passed: 0,
    average_score: 0,
    study_streak_days: 0,
    last_study_date: null,
    updated_at: now,
  };
};

const mapFirebaseUser = (user: FirebaseUser): AuthUser => {
  return {
    id: user.uid,
    email: user.email || '',
    username: user.displayName || user.email?.split('@')[0] || user.uid.slice(0, 8),
    full_name: user.displayName || undefined,
    role: 'student',
    created_at: user.metadata.creationTime || undefined,
    updated_at: user.metadata.lastSignInTime || undefined,
  };
};

type ProfileRole = 'admin' | 'student';

type InviteDoc = {
  email: string;
  emailLower: string;
  role: ProfileRole;
  username?: string | null;
  full_name?: string | null;
  phone?: string | null;
  created_at: string;
  created_by_uid?: string | null;
  used_at?: string | null;
  used_by_uid?: string | null;
};

const isPermissionDenied = (e: any) => {
  const code = e?.code || e?.name;
  return code === 'permission-denied' || code === 'PERMISSION_DENIED';
};

const resolveProfileByUid = async (uid: string): Promise<{ role: ProfileRole; data: any } | null> => {
  try {
    const adminCollections = ['admins', 'admin'];
    for (const c of adminCollections) {
      const adminRef = doc(db, c, uid);
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) return { role: 'admin', data: adminSnap.data() };
    }

    const studentCollections = ['students', 'student'];
    for (const c of studentCollections) {
      const studentRef = doc(db, c, uid);
      const studentSnap = await getDoc(studentRef);
      if (studentSnap.exists()) return { role: 'student', data: studentSnap.data() };
    }
  } catch (e: any) {
    if (isPermissionDenied(e)) {
      throw new Error('Firestore permission denied while resolving profile. Update Firestore security rules to allow reading admins/students profiles.');
    }
    throw e;
  }

  return null;
};

const resolveProfileByEmail = async (email: string): Promise<{ role: ProfileRole; data: any } | null> => {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const adminCollections = ['admins', 'admin'];
    for (const c of adminCollections) {
      const adminQ = query(collection(db, c), where('email', '==', normalizedEmail));
      const adminSnap = await getDocs(adminQ);
      if (!adminSnap.empty) return { role: 'admin', data: adminSnap.docs[0].data() };

      const adminLowerQ = query(collection(db, c), where('emailLower', '==', normalizedEmail));
      const adminLowerSnap = await getDocs(adminLowerQ);
      if (!adminLowerSnap.empty) return { role: 'admin', data: adminLowerSnap.docs[0].data() };
    }

    const studentCollections = ['students', 'student'];
    for (const c of studentCollections) {
      const studentQ = query(collection(db, c), where('email', '==', normalizedEmail));
      const studentSnap = await getDocs(studentQ);
      if (!studentSnap.empty) return { role: 'student', data: studentSnap.docs[0].data() };

      const studentLowerQ = query(collection(db, c), where('emailLower', '==', normalizedEmail));
      const studentLowerSnap = await getDocs(studentLowerQ);
      if (!studentLowerSnap.empty) return { role: 'student', data: studentLowerSnap.docs[0].data() };
    }
  } catch (e: any) {
    if (isPermissionDenied(e)) {
      throw new Error('Firestore permission denied while resolving profile. Update Firestore security rules to allow querying admins/students by email.');
    }
    throw e;
  }

  return null;
};

const toAuthUserWithProfile = async (fbUser: FirebaseUser): Promise<AuthUser | null> => {
  const base = mapFirebaseUser(fbUser);
  const email = base.email;

  const byUid = await resolveProfileByUid(base.id);
  const profile = byUid || (email ? await resolveProfileByEmail(email) : null);
  if (!profile) {
    return null;
  }

  const data = profile.data || {};
  return {
    ...base,
    role: profile.role,
    username: data.username || base.username,
    full_name: data.full_name || data.fullName || base.full_name,
    phone: data.phone || data.phone_number || base.phone,
  };
};

const ensureStudentProfile = async (fbUser: FirebaseUser) => {
  const email = fbUser.email || '';
  const normalizedEmail = email.trim().toLowerCase();
  const now = new Date().toISOString();

  const profileDoc = {
    uid: fbUser.uid,
    email,
    emailLower: normalizedEmail,
    role: 'student',
    username: fbUser.displayName || email.split('@')[0] || fbUser.uid.slice(0, 8),
    full_name: fbUser.displayName || null,
    created_at: now,
    updated_at: now,
  };

  await Promise.all([
    setDoc(doc(db, 'students', fbUser.uid), profileDoc, { merge: true }),
    setDoc(doc(db, 'student', fbUser.uid), profileDoc, { merge: true }),
    // Ensure a default progress doc exists so dashboards don't error.
    setDoc(doc(db, 'progress', `progress-${fbUser.uid}`), buildDefaultProgress(fbUser.uid), { merge: true }),
  ]);
};

class FirebaseAuthService {
  async getCurrentUser(): Promise<AuthUser | null> {
    const user = auth.currentUser;
    if (!user) return null;

    let resolved = await toAuthUserWithProfile(user);
    if (!resolved) {
      try {
        await ensureStudentProfile(user);
        resolved = await toAuthUserWithProfile(user);
      } catch {
        // ignore - handled below
      }
    }

    if (!resolved) {
      await signOut(auth);
      return null;
    }

    return resolved;
  }

  async signUpWithPassword(email: string, password: string, metadata: Record<string, any> = {}): Promise<SignUpResult> {
    try {
      console.log('[FirebaseAuthService] signUpWithPassword start', { email });

      const normalizedEmail = email.trim().toLowerCase();

      // Create Auth user first. After this, Firestore rules can rely on request.auth.
      const credential = await createUserWithEmailAndPassword(auth, email, password);

      // If admin invited this email, use the invited role (admin/student).
      let invited: InviteDoc | null = null;
      try {
        const inviteSnap = await getDoc(doc(db, 'invites', normalizedEmail));
        if (inviteSnap.exists()) {
          const data: any = inviteSnap.data() || {};
          if (!data.used_at && !data.used_by_uid) {
            invited = {
              email: data.email || normalizedEmail,
              emailLower: data.emailLower || normalizedEmail,
              role: data.role === 'admin' ? 'admin' : 'student',
              username: data.username ?? null,
              full_name: data.full_name ?? null,
              phone: data.phone ?? null,
              created_at: data.created_at || new Date().toISOString(),
              created_by_uid: data.created_by_uid ?? null,
              used_at: data.used_at ?? null,
              used_by_uid: data.used_by_uid ?? null,
            };
          }
        }
      } catch {
        // ignore invite lookup errors - fall back to metadata role
      }

      const role: ProfileRole = invited?.role || ((metadata.role as any) === 'admin' ? 'admin' : 'student');

      const profileDoc = {
        uid: credential.user.uid,
        email: email,
        emailLower: normalizedEmail,
        role,
        username: invited?.username || metadata.username || email.split('@')[0],
        full_name: invited?.full_name || metadata.full_name || null,
        phone: invited?.phone || metadata.phone || metadata.phone_number || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const collectionName = role === 'admin' ? 'admins' : 'students';
      await setDoc(doc(db, collectionName, credential.user.uid), profileDoc, { merge: true });

      const legacyCollectionName = role === 'admin' ? 'admin' : 'student';
      await setDoc(doc(db, legacyCollectionName, credential.user.uid), profileDoc, { merge: true });

      if (invited) {
        await setDoc(
          doc(db, 'invites', normalizedEmail),
          {
            used_at: new Date().toISOString(),
            used_by_uid: credential.user.uid,
          },
          { merge: true }
        );
      }

      const resolved = await toAuthUserWithProfile(credential.user);
      if (!resolved) return { error: 'Profile not found after sign up', user: null };

      return { user: resolved };
    } catch (error: any) {
      console.warn('[FirebaseAuthService] signUpWithPassword error', error);
      return { error: error?.message || 'Sign up failed' };
    }
  }

  async signInWithPassword(email: string, password: string): Promise<AuthResult> {
    try {
      console.log('[FirebaseAuthService] signInWithPassword start', { email });
      const credential = await signInWithEmailAndPassword(auth, email, password);
      let resolved = await toAuthUserWithProfile(credential.user);
      if (!resolved) {
        try {
          await ensureStudentProfile(credential.user);
          resolved = await toAuthUserWithProfile(credential.user);
        } catch (e: any) {
          // If we can't create the profile due to rules, fall through to a useful error.
        }
      }

      if (!resolved) {
        await signOut(auth);
        const uid = credential.user?.uid;
        const resolvedEmail = credential.user?.email;
        return {
          error:
            `Login succeeded but profile could not be loaded/created. Ensure Firestore rules allow the signed-in user to read admins/{uid} or students/{uid} and to create students/{uid} on first login. (uid=${uid}, email=${resolvedEmail})`,
          user: null,
        };
      }
      return { user: resolved };
    } catch (error: any) {
      console.warn('[FirebaseAuthService] signInWithPassword error', error);
      if (isPermissionDenied(error)) {
        return {
          error:
            'Login failed due to Firestore permissions. Update Firestore security rules to allow reading your profile in admins/students. (You are authenticated, but blocked from reading profile docs.)',
          user: null,
        };
      }
      return { error: error?.message || 'Login failed', user: null };
    }
  }

  async logout(): Promise<LogoutResult> {
    try {
      await signOut(auth);
      return {};
    } catch (error: any) {
      return { error: error?.message || 'Logout failed' };
    }
  }

  async refreshSession(): Promise<void> {
    const user = auth.currentUser;
    if (!user) return;
    await user.getIdToken(true);
  }

  async sendOTP(_email: string): Promise<SendOTPResult> {
    return { error: 'OTP is not implemented for Firebase email/password auth' };
  }

  async verifyOTPAndLogin(_email: string, _otp: string): Promise<AuthResult> {
    return { error: 'OTP is not implemented for Firebase email/password auth', user: null };
  }

  async signInWithGoogle(): Promise<GoogleSignInResult> {
    return { error: 'Google sign-in is not implemented' };
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        callback(null);
        return;
      }

      toAuthUserWithProfile(user)
        .then((resolved) => callback(resolved))
        .catch(() => callback(null));
    });

    return { unsubscribe };
  }

  async adminListUsers(): Promise<AuthUser[]> {
    const [adminsSnap, studentsSnap, legacyAdminsSnap, legacyStudentsSnap] = await Promise.all([
      getDocs(collection(db, 'admins')),
      getDocs(collection(db, 'students')),
      getDocs(collection(db, 'admin')),
      getDocs(collection(db, 'student')),
    ]);
    const mapDoc = (role: ProfileRole) => (d: any): AuthUser => {
      const data = d.data?.() ? d.data() : d.data;
      return {
        id: d.id,
        email: data?.email || '',
        username: data?.username || undefined,
        full_name: data?.full_name || data?.fullName || undefined,
        avatar_url: data?.avatar_url || undefined,
        phone: data?.phone || data?.phone_number || undefined,
        role,
        created_at: data?.created_at || undefined,
        updated_at: data?.updated_at || undefined,
      };
    };

    const admins = [...adminsSnap.docs, ...legacyAdminsSnap.docs].map(mapDoc('admin'));
    const students = [...studentsSnap.docs, ...legacyStudentsSnap.docs].map(mapDoc('student'));

    const merged = [...admins, ...students];
    const byId = new Map<string, AuthUser>();
    for (const u of merged) {
      const existing = byId.get(u.id);
      if (!existing) {
        byId.set(u.id, u);
        continue;
      }
      const prevTs = existing.updated_at ? new Date(existing.updated_at).getTime() : 0;
      const nextTs = u.updated_at ? new Date(u.updated_at).getTime() : 0;
      if (nextTs >= prevTs) byId.set(u.id, u);
    }

    return [...byId.values()].sort((a, b) => (a.email || '').localeCompare(b.email || ''));
  }

  async adminCreateInvite(input: {
    email: string;
    role: ProfileRole;
    username?: string;
    full_name?: string;
    phone?: string;
    created_by_uid?: string;
  }): Promise<void> {
    const email = input.email.trim().toLowerCase();
    if (!email) throw new Error('Email is required');
    const emailLower = email;
    const role: ProfileRole = input.role === 'admin' ? 'admin' : 'student';

    const now = new Date().toISOString();
    const invite: InviteDoc = {
      email,
      emailLower,
      role,
      username: input.username || null,
      full_name: input.full_name || null,
      phone: input.phone || null,
      created_at: now,
      created_by_uid: input.created_by_uid || null,
      used_at: null,
      used_by_uid: null,
    };

    // Use emailLower as the doc id so sign-up can resolve in O(1) without needing indexes.
    await setDoc(doc(db, 'invites', emailLower), invite as any, { merge: true });
  }

  async adminCreateUser(input: {
    email: string;
    role: ProfileRole;
    username?: string;
    full_name?: string;
    avatar_url?: string;
    phone?: string;
    password?: string;
  }): Promise<AuthUser> {
    const email = input.email.trim().toLowerCase();
    const emailLower = email;
    const role: ProfileRole = input.role === 'admin' ? 'admin' : 'student';

    const primaryCollectionName = role === 'admin' ? 'admins' : 'students';
    const legacyCollectionName = role === 'admin' ? 'admin' : 'student';

    const ref = doc(collection(db, primaryCollectionName));
    const now = new Date().toISOString();

    const profileDoc = {
      email,
      emailLower,
      role,
      username: input.username || email.split('@')[0],
      full_name: input.full_name || null,
      avatar_url: input.avatar_url || null,
      phone: input.phone || null,
      created_at: now,
      updated_at: now,
    };

    await Promise.all([
      setDoc(ref, profileDoc, { merge: true }),
      setDoc(doc(db, legacyCollectionName, ref.id), profileDoc, { merge: true }),
      role === 'student'
        ? setDoc(doc(db, 'progress', `progress-${ref.id}`), buildDefaultProgress(ref.id) as any, { merge: true })
        : Promise.resolve(),
    ]);

    return {
      id: ref.id,
      email,
      username: profileDoc.username,
      full_name: (profileDoc.full_name as any) || undefined,
      avatar_url: (profileDoc.avatar_url as any) || undefined,
      phone: (profileDoc.phone as any) || undefined,
      role,
      created_at: now,
      updated_at: now,
    };
  }

  async adminUpdateUser(
    id: string,
    updates: Partial<{ email: string; username: string; full_name: string; avatar_url: string; role: ProfileRole; phone: string }>
  ): Promise<AuthUser> {
    const targetRole: ProfileRole = updates.role === 'admin' ? 'admin' : 'student';

    const possibleRefs = [doc(db, 'admins', id), doc(db, 'admin', id), doc(db, 'students', id), doc(db, 'student', id)];
    const snaps = await Promise.all(possibleRefs.map((r) => getDoc(r)));
    const foundIdx = snaps.findIndex((s) => s.exists());
    if (foundIdx < 0) throw new Error('User not found');

    const existingRole: ProfileRole = foundIdx === 0 || foundIdx === 1 ? 'admin' : 'student';
    const existingRef = possibleRefs[foundIdx];
    const existingData = snaps[foundIdx].data() || {};

    const now = new Date().toISOString();
    const nextEmail = updates.email ? updates.email.trim().toLowerCase() : existingData.email;
    const next = {
      ...existingData,
      ...updates,
      email: nextEmail,
      emailLower: (nextEmail || '').trim().toLowerCase(),
      role: targetRole,
      updated_at: now,
    };

    const adminRefs = [doc(db, 'admins', id), doc(db, 'admin', id)];
    const studentRefs = [doc(db, 'students', id), doc(db, 'student', id)];
    const allRefs = [...adminRefs, ...studentRefs];

    if (existingRole !== targetRole) {
      await Promise.all(
        allRefs.map(async (r) => {
          const s = await getDoc(r);
          if (s.exists()) await deleteDoc(r);
        })
      );
      const targets = targetRole === 'admin' ? adminRefs : studentRefs;
      await Promise.all(targets.map((r) => setDoc(r, next, { merge: true })));
    } else {
      const targets = existingRole === 'admin' ? adminRefs : studentRefs;
      await Promise.all(targets.map((r) => setDoc(r, next, { merge: true })));
    }

    return {
      id,
      email: next.email || '',
      username: next.username || undefined,
      full_name: next.full_name || undefined,
      avatar_url: next.avatar_url || undefined,
      phone: next.phone || undefined,
      role: targetRole,
      created_at: (next as any).created_at || undefined,
      updated_at: now,
    };
  }

  async adminDeleteUser(id: string): Promise<void> {
    const refs = [doc(db, 'admins', id), doc(db, 'admin', id), doc(db, 'students', id), doc(db, 'student', id)];
    const snaps = await Promise.all(refs.map((r) => getDoc(r)));
    const existsAny = snaps.some((s) => s.exists());
    if (!existsAny) throw new Error('User not found');

    await Promise.all(
      refs.map(async (r, i) => {
        if (snaps[i].exists()) await deleteDoc(r);
      })
    );

    await deleteDoc(doc(db, 'progress', `progress-${id}`)).catch(() => undefined);
  }

  async adminSendPasswordResetEmail(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    await sendPasswordResetEmail(auth, normalized);
  }
}

export const firebaseAuthService = new FirebaseAuthService();
