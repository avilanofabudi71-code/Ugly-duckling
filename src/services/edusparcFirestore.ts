import { User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import {
  INITIAL_BEHAVIOR_LOGS,
  INITIAL_COUNSELING_SESSIONS,
  INITIAL_STUDENTS,
  computeCharacterStatus
} from '../data/edusparcCatalog';
import { OperationType, db, handleFirestoreError, isAdminUser } from '../firebase';
import {
  BehaviorLog,
  CounselingSession,
  CounselingStatus,
  StudentProfile,
  StudentReflection
} from '../types/edusparc';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export function subscribeEdusparcData(
  user: User,
  callbacks: {
    onStudents: (items: StudentProfile[]) => void;
    onLogs: (items: BehaviorLog[]) => void;
    onSessions: (items: CounselingSession[]) => void;
    onReflections: (items: StudentReflection[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const admin = isAdminUser(user);

  const studentsRef = collection(db, 'students');
  const studentsQuery = admin
    ? query(studentsRef)
    : query(studentsRef, where('createdByUid', '==', user.uid));

  const logsRef = collection(db, 'behavior_logs');
  const logsQuery = admin
    ? query(logsRef)
    : query(logsRef, where('recordedByUid', '==', user.uid));

  const sessionsRef = collection(db, 'counseling_sessions');
  const sessionsQuery = admin
    ? query(sessionsRef)
    : query(sessionsRef, where('counselorUid', '==', user.uid));

  const reflectionsRef = collection(db, 'student_reflections');
  const reflectionsQuery = admin
    ? query(reflectionsRef)
    : query(reflectionsRef, where('ownerUid', '==', user.uid));

  const unsubStudents = onSnapshot(
    studentsQuery,
    (snap) => {
      const list: StudentProfile[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          nis: String(data.nis ?? ''),
          name: String(data.name ?? ''),
          className: String(data.className ?? ''),
          gender: data.gender === 'P' ? 'P' : 'L',
          basePoints: Number(data.basePoints ?? 100),
          positivePoints: Number(data.positivePoints ?? 0),
          negativePoints: Number(data.negativePoints ?? 0),
          totalPoints: Number(data.totalPoints ?? 100),
          status: data.status ?? 'Baik',
          attendanceRate: Number(data.attendanceRate ?? 100),
          studentEmail: String(data.studentEmail ?? ''),
          createdByUid: String(data.createdByUid ?? '')
        };
      });
      callbacks.onStudents(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'students');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubLogs = onSnapshot(
    logsQuery,
    (snap) => {
      const list: BehaviorLog[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          studentId: String(data.studentId ?? ''),
          studentName: String(data.studentName ?? ''),
          className: String(data.className ?? ''),
          studentEmail: String(data.studentEmail ?? ''),
          type: data.type === 'negative' ? 'negative' : 'positive',
          dimension: String(data.dimension ?? ''),
          indicatorCode: String(data.indicatorCode ?? ''),
          indicatorTitle: String(data.indicatorTitle ?? ''),
          pointsDelta: Number(data.pointsDelta ?? 0),
          description: String(data.description ?? ''),
          location: String(data.location ?? ''),
          recordedDate: String(data.recordedDate ?? ''),
          recordedByUid: String(data.recordedByUid ?? ''),
          recordedByName: String(data.recordedByName ?? ''),
          recordedByEmail: String(data.recordedByEmail ?? ''),
          status: data.status ?? 'Tercatat'
        };
      });
      list.sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
      callbacks.onLogs(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'behavior_logs');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubSessions = onSnapshot(
    sessionsQuery,
    (snap) => {
      const list: CounselingSession[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          studentId: String(data.studentId ?? ''),
          studentName: String(data.studentName ?? ''),
          className: String(data.className ?? ''),
          studentEmail: String(data.studentEmail ?? ''),
          topic: String(data.topic ?? ''),
          actionPlan: String(data.actionPlan ?? ''),
          scheduledDate: String(data.scheduledDate ?? ''),
          status: data.status ?? 'Terjadwal',
          outcomeNotes: String(data.outcomeNotes ?? ''),
          counselorUid: String(data.counselorUid ?? ''),
          counselorName: String(data.counselorName ?? '')
        };
      });
      list.sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
      callbacks.onSessions(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'counseling_sessions');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubReflections = onSnapshot(
    reflectionsQuery,
    (snap) => {
      const list: StudentReflection[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          studentId: String(data.studentId ?? ''),
          studentName: String(data.studentName ?? ''),
          studentEmail: String(data.studentEmail ?? ''),
          ownerUid: String(data.ownerUid ?? ''),
          reflectionText: String(data.reflectionText ?? ''),
          commitmentGoal: String(data.commitmentGoal ?? ''),
          createdAtIso: new Date().toISOString().slice(0, 10)
        };
      });
      callbacks.onReflections(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'student_reflections');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  return () => {
    unsubStudents();
    unsubLogs();
    unsubSessions();
    unsubReflections();
  };
}

export async function createStudentInFirestore(
  user: User,
  student: Omit<StudentProfile, 'id' | 'createdByUid'>
): Promise<string> {
  const docId = sanitizeId(`stu-${student.nis}`);
  const payload = {
    nis: sanitizeId(student.nis).slice(0, 20),
    name: clampStr(student.name, 80) || 'Siswa Baru',
    className: clampStr(student.className, 20) || '7A',
    gender: student.gender === 'P' ? 'P' : 'L',
    basePoints: 100,
    positivePoints: Math.max(0, Math.min(10000, Math.round(student.positivePoints))),
    negativePoints: Math.max(0, Math.min(10000, Math.round(student.negativePoints))),
    totalPoints: Math.max(-1000, Math.min(10000, Math.round(student.totalPoints))),
    status: computeCharacterStatus(student.totalPoints),
    attendanceRate: Math.max(0, Math.min(100, Math.round(student.attendanceRate))),
    studentEmail: clampStr(student.studentEmail, 120),
    createdByUid: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  try {
    await setDoc(doc(db, 'students', docId), payload);
    return docId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `students/${docId}`);
  }
}

export async function recordBehaviorInFirestore(
  user: User,
  student: StudentProfile,
  entry: Omit<
    BehaviorLog,
    'id' | 'recordedByUid' | 'recordedByName' | 'recordedByEmail'
  >
): Promise<void> {
  const logId = sanitizeId(`log-${Date.now()}`);
  const batch = writeBatch(db);

  const positiveGain = entry.type === 'positive' ? Math.abs(entry.pointsDelta) : 0;
  const negativeLoss = entry.type === 'negative' ? Math.abs(entry.pointsDelta) : 0;
  const nextPositive = student.positivePoints + positiveGain;
  const nextNegative = student.negativePoints + negativeLoss;
  const nextTotal = student.basePoints + nextPositive - nextNegative;

  const logDocRef = doc(db, 'behavior_logs', logId);
  batch.set(logDocRef, {
    studentId: sanitizeId(student.id),
    studentName: clampStr(student.name, 80),
    className: clampStr(student.className, 20),
    studentEmail: clampStr(student.studentEmail, 120),
    type: entry.type,
    dimension: clampStr(entry.dimension, 60),
    indicatorCode: clampStr(entry.indicatorCode, 24),
    indicatorTitle: clampStr(entry.indicatorTitle, 120),
    pointsDelta: Math.max(-100, Math.min(100, Math.round(entry.pointsDelta))),
    description: clampStr(entry.description, 400),
    location: clampStr(entry.location, 80) || 'Lingkungan Sekolah',
    recordedDate: clampStr(entry.recordedDate, 30),
    recordedByUid: user.uid,
    recordedByName: clampStr(user.displayName || user.email || 'Guru SMPN 4 Jember', 80),
    recordedByEmail: clampStr(user.email || '', 120),
    status: entry.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  const studentDocRef = doc(db, 'students', sanitizeId(student.id));
  batch.update(studentDocRef, {
    positivePoints: nextPositive,
    negativePoints: nextNegative,
    totalPoints: nextTotal,
    status: computeCharacterStatus(nextTotal),
    updatedAt: serverTimestamp()
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `behavior_logs/${logId}`);
  }
}

export async function createCounselingInFirestore(
  user: User,
  session: Omit<CounselingSession, 'id' | 'counselorUid' | 'counselorName'>
): Promise<string> {
  const sessionId = sanitizeId(`bk-${Date.now()}`);
  try {
    await setDoc(doc(db, 'counseling_sessions', sessionId), {
      studentId: sanitizeId(session.studentId),
      studentName: clampStr(session.studentName, 80),
      className: clampStr(session.className, 20),
      studentEmail: clampStr(session.studentEmail, 120),
      topic: clampStr(session.topic, 140),
      actionPlan: clampStr(session.actionPlan, 500),
      scheduledDate: clampStr(session.scheduledDate, 30),
      status: session.status,
      outcomeNotes: clampStr(session.outcomeNotes, 500),
      counselorUid: user.uid,
      counselorName: clampStr(user.displayName || user.email || 'Guru BK SMPN 4', 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return sessionId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `counseling_sessions/${sessionId}`);
  }
}

export async function updateCounselingInFirestore(
  sessionId: string,
  updates: { status: CounselingStatus; outcomeNotes: string }
): Promise<void> {
  const id = sanitizeId(sessionId);
  try {
    await updateDoc(doc(db, 'counseling_sessions', id), {
      status: updates.status,
      outcomeNotes: clampStr(updates.outcomeNotes, 500),
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `counseling_sessions/${id}`);
  }
}

export async function createReflectionInFirestore(
  user: User,
  student: StudentProfile,
  reflectionText: string,
  commitmentGoal: string
): Promise<void> {
  const id = sanitizeId(`ref-${Date.now()}`);
  try {
    await setDoc(doc(db, 'student_reflections', id), {
      studentId: sanitizeId(student.id),
      studentName: clampStr(student.name, 80),
      studentEmail: clampStr(user.email || '', 120),
      ownerUid: user.uid,
      reflectionText: clampStr(reflectionText, 600),
      commitmentGoal: clampStr(commitmentGoal, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `student_reflections/${id}`);
  }
}

export async function seedSampleSchoolDataToFirestore(user: User): Promise<void> {
  const batch = writeBatch(db);
  for (const stu of INITIAL_STUDENTS) {
    const sid = sanitizeId(stu.id);
    batch.set(doc(db, 'students', sid), {
      nis: sanitizeId(stu.nis).slice(0, 20),
      name: clampStr(stu.name, 80),
      className: clampStr(stu.className, 20),
      gender: stu.gender,
      basePoints: 100,
      positivePoints: stu.positivePoints,
      negativePoints: stu.negativePoints,
      totalPoints: stu.totalPoints,
      status: stu.status,
      attendanceRate: stu.attendanceRate,
      studentEmail: clampStr(stu.studentEmail, 120),
      createdByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  for (const log of INITIAL_BEHAVIOR_LOGS) {
    const lid = sanitizeId(log.id);
    batch.set(doc(db, 'behavior_logs', lid), {
      studentId: sanitizeId(log.studentId),
      studentName: clampStr(log.studentName, 80),
      className: clampStr(log.className, 20),
      studentEmail: clampStr(log.studentEmail, 120),
      type: log.type,
      dimension: clampStr(log.dimension, 60),
      indicatorCode: clampStr(log.indicatorCode, 24),
      indicatorTitle: clampStr(log.indicatorTitle, 120),
      pointsDelta: log.pointsDelta,
      description: clampStr(log.description, 400),
      location: clampStr(log.location, 80),
      recordedDate: clampStr(log.recordedDate, 30),
      recordedByUid: user.uid,
      recordedByName: clampStr(user.displayName || log.recordedByName, 80),
      recordedByEmail: clampStr(user.email || '', 120),
      status: log.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  for (const bk of INITIAL_COUNSELING_SESSIONS) {
    const bid = sanitizeId(bk.id);
    batch.set(doc(db, 'counseling_sessions', bid), {
      studentId: sanitizeId(bk.studentId),
      studentName: clampStr(bk.studentName, 80),
      className: clampStr(bk.className, 20),
      studentEmail: clampStr(bk.studentEmail, 120),
      topic: clampStr(bk.topic, 140),
      actionPlan: clampStr(bk.actionPlan, 500),
      scheduledDate: clampStr(bk.scheduledDate, 30),
      status: bk.status,
      outcomeNotes: clampStr(bk.outcomeNotes, 500),
      counselorUid: user.uid,
      counselorName: clampStr(user.displayName || bk.counselorName, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'students/seed_batch');
  }
}
