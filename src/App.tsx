import React, { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  ClipboardPlus,
  Database,
  LogIn,
  LogOut,
  Menu
} from 'lucide-react';
import { CatalogView } from './components/CatalogView';
import { CounselingView } from './components/CounselingView';
import { DashboardSidebar } from './components/DashboardSidebar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OverviewView } from './components/OverviewView';
import { PortalLanding } from './components/PortalLanding';
import { RecordBehaviorView } from './components/RecordBehaviorView';
import { StudentSelfPortalView } from './components/StudentSelfPortalView';
import { StudentsDirectoryView } from './components/StudentsDirectoryView';
import {
  INITIAL_BEHAVIOR_LOGS,
  INITIAL_COUNSELING_SESSIONS,
  INITIAL_REFLECTIONS,
  INITIAL_STUDENTS,
  computeCharacterStatus
} from './data/edusparcCatalog';
import {
  auth,
  formatFirebaseAuthError,
  isAdminUser,
  signInWithGoogle,
  signOutGoogle
} from './firebase';
import {
  createCounselingInFirestore,
  createReflectionInFirestore,
  createStudentInFirestore,
  recordBehaviorInFirestore,
  seedSampleSchoolDataToFirestore,
  subscribeEdusparcData,
  updateCounselingInFirestore
} from './services/edusparcFirestore';
import {
  BehaviorLog,
  CounselingSession,
  CounselingStatus,
  DashboardTab,
  StudentProfile,
  StudentReflection,
  UserRoleView
} from './types/edusparc';

const STORAGE_KEY = 'edusparc_smpn4jbr_v1';

interface LocalStoreState {
  students: StudentProfile[];
  logs: BehaviorLog[];
  sessions: CounselingSession[];
  reflections: StudentReflection[];
}

function loadLocalStore(): LocalStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
      if (Array.isArray(parsed.students) && Array.isArray(parsed.logs)) {
        return {
          students: parsed.students,
          logs: parsed.logs,
          sessions: Array.isArray(parsed.sessions)
            ? parsed.sessions
            : INITIAL_COUNSELING_SESSIONS,
          reflections: Array.isArray(parsed.reflections)
            ? parsed.reflections
            : INITIAL_REFLECTIONS
        };
      }
    }
  } catch {
    // Ignore storage parse failure
  }
  return {
    students: INITIAL_STUDENTS,
    logs: INITIAL_BEHAVIOR_LOGS,
    sessions: INITIAL_COUNSELING_SESSIONS,
    reflections: INITIAL_REFLECTIONS
  };
}

const TAB_LABELS: Record<DashboardTab, string> = {
  overview: 'Ringkasan Karakter',
  record: 'Catat Perilaku',
  students: 'Data & Rapor Siswa',
  counseling: 'Pembinaan & BK',
  catalog: 'Katalog Poin',
  student_portal: 'Portal Mawas Diri Siswa'
};

export function App() {
  const [view, setView] = useState<'portal' | 'workspace'>('portal');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [roleView, setRoleView] = useState<UserRoleView>('guru');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('edusparc_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('edusparc_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Local / Demo state
  const [localStore, setLocalStore] = useState<LocalStoreState>(() => loadLocalStore());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localStore));
    } catch {
      // Ignore storage quota error
    }
  }, [localStore]);

  // Cloud state (active when authenticated with verified Google account)
  const [cloudStudents, setCloudStudents] = useState<StudentProfile[]>([]);
  const [cloudLogs, setCloudLogs] = useState<BehaviorLog[]>([]);
  const [cloudSessions, setCloudSessions] = useState<CounselingSession[]>([]);
  const [cloudReflections, setCloudReflections] = useState<StudentReflection[]>([]);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && isAdminUser(nextUser)) {
        setRoleView('admin');
      }
    });
    return unsub;
  }, []);

  const isCloudMode = Boolean(user && user.emailVerified);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }
    setCloudSyncing(true);
    setCloudError(null);
    const unsub = subscribeEdusparcData(user, {
      onStudents: (items) => {
        setCloudStudents(items);
        setCloudSyncing(false);
      },
      onLogs: (items) => setCloudLogs(items),
      onSessions: (items) => setCloudSessions(items),
      onReflections: (items) => setCloudReflections(items),
      onError: (err) => {
        setCloudError(err.message);
        setCloudSyncing(false);
      }
    });
    return unsub;
  }, [authReady, user]);

  // Active dataset (Cloud if signed in, otherwise Local Demo)
  const students = isCloudMode ? cloudStudents : localStore.students;
  const logs = isCloudMode ? cloudLogs : localStore.logs;
  const sessions = isCloudMode ? cloudSessions : localStore.sessions;
  const reflections = isCloudMode ? cloudReflections : localStore.reflections;

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [recordStudentId, setRecordStudentId] = useState<string | null>(null);
  const [preselectedIndicatorCode, setPreselectedIndicatorCode] = useState<
    string | null
  >(null);
  const [bkStudentId, setBkStudentId] = useState<string | null>(null);

  const summaryStats = useMemo(() => {
    const totalStudents = students.length;
    const totalPositiveLogs = logs.filter((l) => l.type === 'positive').length;
    const totalNegativeLogs = logs.filter((l) => l.type === 'negative').length;
    const avgPoints =
      totalStudents > 0
        ? Math.round(students.reduce((s, x) => s + x.totalPoints, 0) / totalStudents)
        : 100;
    return { totalStudents, totalPositiveLogs, totalNegativeLogs, avgPoints };
  }, [students, logs]);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setView('workspace');
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOutGoogle();
    setRoleView('guru');
  };

  const handleSeedCloud = async () => {
    if (!user) return;
    setCloudSyncing(true);
    try {
      await seedSampleSchoolDataToFirestore(user);
    } finally {
      setCloudSyncing(false);
    }
  };

  const handleAddStudent = async (
    student: Omit<StudentProfile, 'id' | 'createdByUid'>
  ) => {
    if (isCloudMode && user) {
      await createStudentInFirestore(user, student);
      return;
    }
    const newProfile: StudentProfile = {
      ...student,
      id: `stu-${student.nis.replace(/[^a-zA-Z0-9_-]/g, '')}-${Date.now()}`,
      createdByUid: 'demo-teacher'
    };
    setLocalStore((prev) => ({
      ...prev,
      students: [newProfile, ...prev.students]
    }));
  };

  const handleSubmitBehavior = async (
    student: StudentProfile,
    entry: Omit<BehaviorLog, 'id' | 'recordedByUid' | 'recordedByName' | 'recordedByEmail'>
  ) => {
    if (isCloudMode && user) {
      await recordBehaviorInFirestore(user, student, entry);
      return;
    }

    const posAdd = entry.type === 'positive' ? Math.abs(entry.pointsDelta) : 0;
    const negAdd = entry.type === 'negative' ? Math.abs(entry.pointsDelta) : 0;
    const newLog: BehaviorLog = {
      ...entry,
      id: `log-${Date.now()}`,
      recordedByUid: 'demo-teacher',
      recordedByName:
        roleView === 'bk'
          ? 'Dra. Endang Sulistyowati (BK)'
          : roleView === 'wali_kelas'
          ? 'Wali Kelas SMPN 4'
          : 'Lamidi, S.Pd.',
      recordedByEmail: 'guru@smpn4jbr.sch.id'
    };

    setLocalStore((prev) => ({
      ...prev,
      logs: [newLog, ...prev.logs],
      students: prev.students.map((s) => {
        if (s.id !== student.id) return s;
        const nextPos = s.positivePoints + posAdd;
        const nextNeg = s.negativePoints + negAdd;
        const nextTotal = s.basePoints + nextPos - nextNeg;
        return {
          ...s,
          positivePoints: nextPos,
          negativePoints: nextNeg,
          totalPoints: nextTotal,
          status: computeCharacterStatus(nextTotal)
        };
      })
    }));
  };

  const handleCreateSession = async (
    session: Omit<CounselingSession, 'id' | 'counselorUid' | 'counselorName'>
  ) => {
    if (isCloudMode && user) {
      await createCounselingInFirestore(user, session);
      return;
    }
    const newSession: CounselingSession = {
      ...session,
      id: `bk-${Date.now()}`,
      counselorUid: 'demo-teacher',
      counselorName: 'Dra. Endang Sulistyowati (BK)'
    };
    setLocalStore((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions]
    }));
  };

  const handleUpdateSessionStatus = async (
    sessionId: string,
    status: CounselingStatus,
    outcomeNotes: string
  ) => {
    if (isCloudMode && user) {
      await updateCounselingInFirestore(sessionId, { status, outcomeNotes });
      return;
    }
    setLocalStore((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, status, outcomeNotes } : s
      )
    }));
  };

  const handleSubmitReflection = async (
    student: StudentProfile,
    reflectionText: string,
    commitmentGoal: string
  ) => {
    if (isCloudMode && user) {
      await createReflectionInFirestore(user, student, reflectionText, commitmentGoal);
      return;
    }
    const newRef: StudentReflection = {
      id: `ref-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.studentEmail || 'siswa@smpn4jbr.belajar.id',
      ownerUid: 'demo-student',
      reflectionText,
      commitmentGoal,
      createdAtIso: new Date().toISOString().slice(0, 10)
    };
    setLocalStore((prev) => ({
      ...prev,
      reflections: [newRef, ...prev.reflections]
    }));
  };

  return (
    <ErrorBoundary>
      {view === 'portal' ? (
        <PortalLanding
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onEnterWorkspace={(role, tab) => {
            setRoleView(role);
            if (tab) setActiveTab(tab);
            setView('workspace');
          }}
          onGoogleLogin={handleGoogleLogin}
          authLoading={authLoading}
          authError={authError}
          totalStudents={summaryStats.totalStudents}
          totalPositiveLogs={summaryStats.totalPositiveLogs}
          totalNegativeLogs={summaryStats.totalNegativeLogs}
          avgPoints={summaryStats.avgPoints}
        />
      ) : (
        <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
          <DashboardSidebar
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            roleView={roleView}
            onChangeRoleView={(r) => setRoleView(r)}
            onBackToPortal={() => setView('portal')}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Workspace Top Bar */}
            <header className="h-16 px-4 sm:px-6 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Buka menu navigasi"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
                  <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                    EDUSPARC
                  </span>
                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">
                    /
                  </span>
                  <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">
                    {TAB_LABELS[activeTab]}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {isCloudMode && user ? (
                  <div className="flex items-center gap-2.5">
                    <span className="hidden md:inline text-xs text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
                      {user.displayName || user.email}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Keluar</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{authLoading ? 'Memproses...' : 'Login Google'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('record')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ClipboardPlus className="w-3.5 h-3.5" />
                  <span>Catat Perilaku</span>
                </button>
              </div>
            </header>

            {/* Main Viewport */}
            <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
              {authError && (
                <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-300">
                  {authError}
                </div>
              )}

              {cloudError && (
                <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-300">
                  Sinkronisasi database: {cloudError}
                </div>
              )}

              {isCloudMode && !cloudSyncing && students.length === 0 && (
                <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                      Database Cloud Siap Digunakan
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Belum ada data siswa tersimpan pada akun Anda. Muat data awal contoh
                      SMPN 4 Jember atau tambah siswa secara manual.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedCloud}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Muat Data Contoh ke Cloud</span>
                  </button>
                </div>
              )}

              {cloudSyncing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
                    >
                      <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="mt-4 h-7 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {activeTab === 'overview' && (
                    <OverviewView
                      students={students}
                      logs={logs}
                      sessions={sessions}
                      onNavigateTab={(tab) => setActiveTab(tab)}
                      onSelectStudent={(id) => {
                        setSelectedStudentId(id);
                        setActiveTab('students');
                      }}
                    />
                  )}

                  {activeTab === 'record' && (
                    <RecordBehaviorView
                      students={students}
                      preselectedStudentId={recordStudentId}
                      preselectedIndicatorCode={preselectedIndicatorCode}
                      onSubmitBehavior={handleSubmitBehavior}
                      onScheduleBkFromRecord={(stu) => {
                        setBkStudentId(stu.id);
                        setActiveTab('counseling');
                      }}
                    />
                  )}

                  {activeTab === 'students' && (
                    <StudentsDirectoryView
                      students={students}
                      logs={logs}
                      selectedStudentId={selectedStudentId}
                      onSelectStudent={(id) => setSelectedStudentId(id)}
                      onAddStudent={handleAddStudent}
                      onRecordForStudent={(id) => {
                        setRecordStudentId(id);
                        setActiveTab('record');
                      }}
                    />
                  )}

                  {activeTab === 'counseling' && (
                    <CounselingView
                      students={students}
                      sessions={sessions}
                      preselectedStudentId={bkStudentId}
                      onCreateSession={handleCreateSession}
                      onUpdateSessionStatus={handleUpdateSessionStatus}
                    />
                  )}

                  {activeTab === 'catalog' && (
                    <CatalogView
                      onUseIndicator={(code) => {
                        setPreselectedIndicatorCode(code);
                        setActiveTab('record');
                      }}
                    />
                  )}

                  {activeTab === 'student_portal' && (
                    <StudentSelfPortalView
                      students={students}
                      logs={logs}
                      reflections={reflections}
                      onSubmitReflection={handleSubmitReflection}
                    />
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
}

export default App;
