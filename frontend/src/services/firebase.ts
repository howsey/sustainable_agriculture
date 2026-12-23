import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import type {
  AssessmentSubmission,
  EmailDeliveryInfo,
  RespondentProfile,
  ScoreValue,
  ScoringResult,
} from '../types/assessment';

const LOCAL_STORAGE_KEY = 'asc_bap_submissions_v1';
const COLLECTION_NAME = 'sustainability_assessments';
const API_BASE = (import.meta.env.VITE_API_URL?.trim() || '/api').replace(/\/$/, '');

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;

function getDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  if (!dbInstance) {
    appInstance = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    dbInstance = getFirestore(appInstance);
  }
  return dbInstance;
}

function readLocalSubmissions(): AssessmentSubmission[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AssessmentSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSubmissions(items: AssessmentSubmission[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchWithTimeout(input: string, init?: RequestInit, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function saveAssessment(
  profile: RespondentProfile,
  scores: Record<string, ScoreValue>,
  result: ScoringResult
): Promise<{ submission: AssessmentSubmission; warning?: string }> {
  const createdAt = new Date().toISOString();

  // 1. Primary: Save to Backend API -> PostgreSQL Database (Docker / Full-Stack)
  try {
    const res = await fetchWithTimeout(`${API_BASE}/assessments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile, scores, result }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        id: string;
        createdAt: string;
        profile: RespondentProfile;
        scores: Record<string, ScoreValue>;
        result: ScoringResult;
        emailDelivery?: EmailDeliveryInfo;
      };
      const submission: AssessmentSubmission = {
        id: data.id,
        createdAt: data.createdAt || createdAt,
        storageMode: 'database',
        profile: data.profile,
        scores: data.scores,
        result: data.result,
        emailDelivery: data.emailDelivery,
      };

      // Optional non-blocking mirror to Firebase if configured
      const db = getDb();
      if (db) {
        void addDoc(collection(db, COLLECTION_NAME), {
          profile,
          scores,
          result,
          createdAt: submission.createdAt,
          createdAtServer: serverTimestamp(),
          databaseId: submission.id,
        }).catch(() => {});
      }

      const existing = readLocalSubmissions();
      writeLocalSubmissions([submission, ...existing.filter((x) => x.id !== submission.id)]);
      return { submission };
    }
  } catch {
    // Backend unavailable; fall through to Firebase or localStorage
  }

  // 2. Secondary: Save directly to Firebase Firestore if configured
  const db = getDb();
  if (db) {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        profile,
        scores,
        result,
        createdAt,
        createdAtServer: serverTimestamp(),
      });

      const submission: AssessmentSubmission = {
        id: docRef.id,
        createdAt,
        storageMode: 'firebase',
        profile,
        scores,
        result,
      };

      const existing = readLocalSubmissions();
      writeLocalSubmissions([submission, ...existing.filter((x) => x.id !== submission.id)]);
      return { submission };
    } catch (err) {
      console.error('Firestore save error, falling back to localStorage:', err);
      const fallbackSubmission: AssessmentSubmission = {
        id: `local-${Date.now()}`,
        createdAt,
        storageMode: 'local',
        profile,
        scores,
        result,
      };
      const existing = readLocalSubmissions();
      writeLocalSubmissions([fallbackSubmission, ...existing]);
      return {
        submission: fallbackSubmission,
        warning:
          'Koneksi ke server database & Firebase gagal. Data sementara diamankan di penyimpanan lokal browser.',
      };
    }
  }

  // 3. Fallback: Local browser storage
  const localSubmission: AssessmentSubmission = {
    id: `local-${Date.now()}`,
    createdAt,
    storageMode: 'local',
    profile,
    scores,
    result,
    emailDelivery: {
      sent: false,
      to: profile.email,
      reason: 'offline',
      message:
        'Server backend tidak aktif, sehingga pengiriman email PDF otomatis dilewati. Gunakan tombol Simpan PDF atau jalankan via Docker/backend.',
    },
  };
  const existing = readLocalSubmissions();
  writeLocalSubmissions([localSubmission, ...existing]);
  return { submission: localSubmission };
}

export async function resendAssessmentEmail(id: string): Promise<EmailDeliveryInfo> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/assessments/${encodeURIComponent(id)}/resend-email`,
      { method: 'POST' },
      15000
    );
    const data = (await res.json()) as EmailDeliveryInfo & { error?: string };
    if (!res.ok) {
      return {
        sent: false,
        to: '',
        reason: 'smtp_error',
        message: data.error || 'Gagal mengirim ulang email PDF.',
      };
    }
    return data;
  } catch {
    return {
      sent: false,
      to: '',
      reason: 'offline',
      message: 'Backend belum berjalan. Jalankan backend atau Docker terlebih dahulu untuk mengirim email PDF.',
    };
  }
}

export function getAssessmentPdfUrl(id: string): string {
  return `${API_BASE}/assessments/${encodeURIComponent(id)}/pdf`;
}

export async function fetchAllAssessments(): Promise<{
  submissions: AssessmentSubmission[];
  source: 'database' | 'firebase' | 'local';
  warning?: string;
}> {
  // 1. Try Backend API (PostgreSQL)
  try {
    const res = await fetchWithTimeout(`${API_BASE}/assessments`);
    if (res.ok) {
      const rows = (await res.json()) as {
        id: string;
        createdAt: string;
        profile: RespondentProfile;
        scores: Record<string, ScoreValue>;
        result: ScoringResult;
      }[];

      const dbItems: AssessmentSubmission[] = rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt,
        storageMode: 'database',
        profile: r.profile,
        scores: r.scores,
        result: r.result,
      }));

      const localOnly = readLocalSubmissions().filter((item) => item.storageMode === 'local');
      const combined = [...dbItems, ...localOnly].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return { submissions: combined, source: 'database' };
    }
  } catch {
    // Backend unavailable; try Firebase or local
  }

  // 2. Try Firebase Firestore
  const db = getDb();
  if (db) {
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const remoteItems: AssessmentSubmission[] = snap.docs.map((d) => {
        const data = d.data() as {
          profile: RespondentProfile;
          scores: Record<string, ScoreValue>;
          result: ScoringResult;
          createdAt?: string;
        };
        return {
          id: d.id,
          createdAt: data.createdAt || new Date().toISOString(),
          storageMode: 'firebase',
          profile: data.profile,
          scores: data.scores,
          result: data.result,
        };
      });

      const localOnly = readLocalSubmissions().filter((item) => item.storageMode === 'local');
      const combined = [...remoteItems, ...localOnly].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return { submissions: combined, source: 'firebase' };
    } catch (err) {
      console.error('Firestore fetch error:', err);
      return {
        submissions: readLocalSubmissions(),
        source: 'local',
        warning: 'Gagal memuat dari Firestore. Menampilkan data dari penyimpanan lokal.',
      };
    }
  }

  return {
    submissions: readLocalSubmissions(),
    source: 'local',
  };
}

export async function removeAssessment(submission: AssessmentSubmission): Promise<void> {
  if (submission.storageMode === 'database') {
    await fetchWithTimeout(`${API_BASE}/assessments/${encodeURIComponent(submission.id)}`, {
      method: 'DELETE',
    });
  } else if (submission.storageMode === 'firebase') {
    const db = getDb();
    if (db) {
      await deleteDoc(doc(db, COLLECTION_NAME, submission.id));
    }
  }
  const remaining = readLocalSubmissions().filter((item) => item.id !== submission.id);
  writeLocalSubmissions(remaining);
}
