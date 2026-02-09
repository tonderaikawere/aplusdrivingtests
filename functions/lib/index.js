"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminDeleteUserAuth = exports.adminUpdateUserAuth = exports.adminCreateUserAuth = void 0;
const admin = __importStar(require("firebase-admin"));
const https_1 = require("firebase-functions/v2/https");
admin.initializeApp();
const buildProgress = (studentUid) => {
    const now = new Date().toISOString();
    return {
        id: `progress-${studentUid}`,
        student_id: studentUid,
        total_tests_taken: 0,
        total_tests_passed: 0,
        average_score: 0,
        study_streak_days: 0,
        last_study_date: null,
        updated_at: now,
    };
};
const assertAdmin = async (uid) => {
    const [snap1, snap2] = await Promise.all([
        admin.firestore().doc(`admin/${uid}`).get(),
        admin.firestore().doc(`admins/${uid}`).get(),
    ]);
    const snap = snap1.exists ? snap1 : snap2;
    if (!snap.exists)
        throw new https_1.HttpsError('permission-denied', 'Admin access required');
    const data = snap.data() || {};
    if (data.role && data.role !== 'admin')
        throw new https_1.HttpsError('permission-denied', 'Admin access required');
};
const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const buildProfile = (input) => {
    const now = new Date().toISOString();
    const emailLower = normalizeEmail(input.email);
    const username = (input.username || emailLower.split('@')[0] || '').trim();
    return {
        id: input.uid,
        email: emailLower,
        emailLower,
        role: input.role,
        username: username || null,
        full_name: (input.full_name || '').trim() || null,
        phone: (input.phone || '').trim() || null,
        avatar_url: (input.avatar_url || '').trim() || null,
        created_at: now,
        updated_at: now,
    };
};
exports.adminCreateUserAuth = (0, https_1.onCall)(async (request) => {
    const callerUid = request.auth?.uid;
    if (!callerUid)
        throw new https_1.HttpsError('unauthenticated', 'You must be logged in');
    await assertAdmin(callerUid);
    const email = normalizeEmail((request.data || {}).email);
    const password = String((request.data || {}).password || '').trim();
    const role = (request.data || {}).role === 'admin' ? 'admin' : 'student';
    if (!email)
        throw new https_1.HttpsError('invalid-argument', 'Email is required');
    if (password.length < 6)
        throw new https_1.HttpsError('invalid-argument', 'Temporary password must be at least 6 characters');
    const username = (request.data || {}).username ? String((request.data || {}).username) : undefined;
    const full_name = (request.data || {}).full_name ? String((request.data || {}).full_name) : undefined;
    const phone = (request.data || {}).phone ? String((request.data || {}).phone) : undefined;
    const avatar_url = (request.data || {}).avatar_url ? String((request.data || {}).avatar_url) : undefined;
    const userRecord = await admin.auth().createUser({
        email,
        password,
        displayName: full_name && full_name.trim().length ? full_name.trim() : undefined,
    });
    const profile = buildProfile({ uid: userRecord.uid, email, role, username, full_name, phone, avatar_url });
    const primaryCollectionName = role === 'admin' ? 'admin' : 'students';
    const legacyCollectionName = role === 'admin' ? 'admins' : 'student';
    await Promise.all([
        admin.firestore().doc(`${primaryCollectionName}/${userRecord.uid}`).set(profile, { merge: true }),
        admin.firestore().doc(`${legacyCollectionName}/${userRecord.uid}`).set(profile, { merge: true }),
        role === 'student'
            ? admin
                .firestore()
                .doc(`progress/progress-${userRecord.uid}`)
                .set(buildProgress(userRecord.uid), { merge: true })
            : Promise.resolve(),
    ]);
    return { uid: userRecord.uid, profile };
});
exports.adminUpdateUserAuth = (0, https_1.onCall)(async (request) => {
    const callerUid = request.auth?.uid;
    if (!callerUid)
        throw new https_1.HttpsError('unauthenticated', 'You must be logged in');
    await assertAdmin(callerUid);
    const uid = String((request.data || {}).uid || '').trim();
    if (!uid)
        throw new https_1.HttpsError('invalid-argument', 'uid is required');
    const nextEmail = (request.data || {}).email ? normalizeEmail((request.data || {}).email) : undefined;
    const nextRole = (request.data || {}).role ? ((request.data || {}).role === 'admin' ? 'admin' : 'student') : undefined;
    const username = (request.data || {}).username !== undefined ? String((request.data || {}).username || '') : undefined;
    const full_name = (request.data || {}).full_name !== undefined ? String((request.data || {}).full_name || '') : undefined;
    const phone = (request.data || {}).phone !== undefined ? String((request.data || {}).phone || '') : undefined;
    const avatar_url = (request.data || {}).avatar_url !== undefined ? String((request.data || {}).avatar_url || '') : undefined;
    const authUpdates = {};
    if (nextEmail)
        authUpdates.email = nextEmail;
    if (full_name !== undefined)
        authUpdates.displayName = full_name.trim().length ? full_name.trim() : undefined;
    if (Object.keys(authUpdates).length)
        await admin.auth().updateUser(uid, authUpdates);
    const [adminSnap, studentSnap] = await Promise.all([
        admin.firestore().doc(`admin/${uid}`).get(),
        admin.firestore().doc(`students/${uid}`).get(),
    ]);
    const existing = (adminSnap.exists ? adminSnap.data() : studentSnap.exists ? studentSnap.data() : {}) || {};
    const existingRole = adminSnap.exists ? 'admin' : 'student';
    const targetRole = nextRole || existingRole;
    const collectionName = targetRole === 'admin' ? 'admin' : 'students';
    const now = new Date().toISOString();
    const merged = {
        ...existing,
        ...(nextEmail ? { email: nextEmail, emailLower: nextEmail } : {}),
        ...(username !== undefined ? { username: username.trim() || null } : {}),
        ...(full_name !== undefined ? { full_name: full_name.trim() || null } : {}),
        ...(phone !== undefined ? { phone: phone.trim() || null } : {}),
        ...(avatar_url !== undefined ? { avatar_url: avatar_url.trim() || null } : {}),
        role: targetRole,
        updated_at: now,
    };
    if (existingRole !== targetRole) {
        await Promise.all([
            admin.firestore().doc(`admin/${uid}`).delete().catch(() => undefined),
            admin.firestore().doc(`students/${uid}`).delete().catch(() => undefined),
        ]);
    }
    await admin.firestore().doc(`${collectionName}/${uid}`).set(merged, { merge: true });
    return { uid, profile: merged };
});
exports.adminDeleteUserAuth = (0, https_1.onCall)(async (request) => {
    const callerUid = request.auth?.uid;
    if (!callerUid)
        throw new https_1.HttpsError('unauthenticated', 'You must be logged in');
    await assertAdmin(callerUid);
    const uid = String((request.data || {}).uid || '').trim();
    if (!uid)
        throw new https_1.HttpsError('invalid-argument', 'uid is required');
    if (uid === callerUid)
        throw new https_1.HttpsError('failed-precondition', 'You cannot delete your own account while logged in');
    await Promise.all([
        admin.auth().deleteUser(uid).catch(() => undefined),
        admin.firestore().doc(`admin/${uid}`).delete().catch(() => undefined),
        admin.firestore().doc(`students/${uid}`).delete().catch(() => undefined),
    ]);
    return { ok: true };
});
