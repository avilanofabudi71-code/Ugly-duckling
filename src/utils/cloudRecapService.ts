import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { StudentRecapRecord } from '../data/gameData';
import { OperationType, db, handleFirestoreError } from '../firebase';

const COLLECTION_NAME = 'student_results';

function formatTimestamp(ts: unknown, fallback: string): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  return fallback;
}

export async function ensureAdminProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `admins/${user.uid}`;
  try {
    const adminRef = doc(db, 'admins', user.uid);
    const snap = await getDoc(adminRef);
    if (!snap.exists()) {
      await setDoc(adminRef, {
        email: user.email,
        role: 'admin',
        createdAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const createdDocIds = new Set<string>();

export function formatFirestoreErrorMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage) as { error?: string; operationType?: string };
    if (parsed && parsed.error) {
      if (parsed.error.includes('Missing or insufficient permissions')) {
        return 'Firestore permission denied. Please verify you are signed in with your verified Google account (lamidi71@guru.smp.belajar.id for Admin access).';
      }
      return parsed.error;
    }
  } catch {
    // Plain message
  }
  return rawMessage;
}

export async function upsertCloudStudentRecord(
  user: User,
  submissionId: string,
  record: StudentRecapRecord
): Promise<void> {
  if (!user.emailVerified || !user.email) return;

  const safeId = submissionId.replace(/[/\\]/g, '_').slice(0, 128);
  const path = `${COLLECTION_NAME}/${safeId}`;
  const docRef = doc(db, COLLECTION_NAME, safeId);

  const normalizedPayload = {
    uid: user.uid,
    studentEmail: user.email,
    name: (record.name.trim() || user.displayName || 'Student').slice(0, 60),
    className: (record.className.trim() || '-').slice(0, 20),
    absenNumber: (record.absenNumber.trim() || '-').slice(0, 12),
    score: Math.max(0, Math.min(10000, Math.round(record.score))),
    mastery: Math.max(0, Math.min(100, Math.round(record.mastery))),
    completedChapters: (record.completedChapters ?? [])
      .map((n) => Math.round(n))
      .filter((n) => n >= 1 && n <= 5)
      .slice(0, 5),
    correctCount: Math.max(0, Math.min(20, Math.round(record.correctCount))),
    totalQuestions: Math.max(1, Math.min(20, Math.round(record.totalQuestions || 20))),
    answers: (record.answers ?? []).slice(0, 20),
    completedAt: (record.completedAt || new Date().toLocaleString('en-GB')).slice(0, 40)
  };

  let exists = createdDocIds.has(safeId);
  if (!exists) {
    try {
      const snap = await getDoc(docRef);
      exists = snap.exists();
      if (exists) createdDocIds.add(safeId);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (!exists) {
    try {
      await setDoc(docRef, {
        ...normalizedPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      createdDocIds.add(safeId);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(docRef, {
        ...normalizedPayload,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export function subscribeToCloudResults(
  user: User,
  isAdmin: boolean,
  onRecords: (records: StudentRecapRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const resultsCol = collection(db, COLLECTION_NAME);
  const q = isAdmin
    ? query(resultsCol, orderBy('createdAt', 'desc'))
    : query(resultsCol, where('uid', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<{ record: StudentRecapRecord; sortMillis: number }> = snapshot.docs.map(
        (docSnap) => {
          const d = docSnap.data();
          const sortMillis =
            d.updatedAt instanceof Timestamp
              ? d.updatedAt.toMillis()
              : d.createdAt instanceof Timestamp
                ? d.createdAt.toMillis()
                : 0;
          return {
            sortMillis,
            record: {
              id: docSnap.id,
              uid: typeof d.uid === 'string' ? d.uid : undefined,
              studentEmail: typeof d.studentEmail === 'string' ? d.studentEmail : undefined,
              name: typeof d.name === 'string' ? d.name : 'Student',
              className: typeof d.className === 'string' ? d.className : '-',
              absenNumber: typeof d.absenNumber === 'string' ? d.absenNumber : '-',
              score: typeof d.score === 'number' ? d.score : 0,
              mastery: typeof d.mastery === 'number' ? d.mastery : 0,
              completedChapters: Array.isArray(d.completedChapters) ? d.completedChapters : [],
              correctCount: typeof d.correctCount === 'number' ? d.correctCount : 0,
              totalQuestions: typeof d.totalQuestions === 'number' ? d.totalQuestions : 5,
              answers: Array.isArray(d.answers) ? d.answers : [],
              completedAt:
                typeof d.completedAt === 'string'
                  ? d.completedAt
                  : formatTimestamp(d.updatedAt ?? d.createdAt, '-'),
              source: 'cloud'
            }
          };
        }
      );

      if (!isAdmin) {
        items.sort((a, b) => b.sortMillis - a.sortMillis);
      }
      onRecords(items.map((item) => item.record));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function deleteCloudStudentRecord(id: string): Promise<void> {
  const path = `${COLLECTION_NAME}/${id}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCloudStudentRecords(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    for (let i = 0; i < ids.length; i += 400) {
      const chunk = ids.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, COLLECTION_NAME, id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, COLLECTION_NAME);
  }
}
