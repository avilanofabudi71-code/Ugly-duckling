import { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Download,
  FileSpreadsheet,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
  X
} from 'lucide-react';
import { StudentRecapRecord } from '../data/gameData';
import { ADMIN_EMAIL, FIREBASE_AUTH_SETTINGS_URL } from '../firebase';
import { downloadRecapCsv, downloadRecapExcel } from '../utils/recapStorage';

interface RecapModalProps {
  open: boolean;
  records: StudentRecapRecord[];
  user: User | null;
  isAdmin: boolean;
  authBusy: boolean;
  cloudError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onDeleteRecord: (record: StudentRecapRecord) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function RecapModal({
  open,
  records,
  user,
  isAdmin,
  authBusy,
  cloudError,
  onSignIn,
  onSignOut,
  onDeleteRecord,
  onClearAll,
  onClose
}: RecapModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      const cls = r.className.trim();
      if (cls && cls !== '-') set.add(cls);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (classFilter !== 'ALL' && rec.className.trim() !== classFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.className.toLowerCase().includes(q) ||
        rec.absenNumber.toLowerCase().includes(q) ||
        (rec.studentEmail ?? '').toLowerCase().includes(q)
      );
    });
  }, [records, classFilter, searchQuery]);

  if (!open) return null;

  const avgCorrect =
    filteredRecords.length > 0
      ? (
          filteredRecords.reduce((acc, r) => acc + r.correctCount, 0) / filteredRecords.length
        ).toFixed(1)
      : '0.0';

  const avgScore =
    filteredRecords.length > 0
      ? Math.round(filteredRecords.reduce((acc, r) => acc + r.score, 0) / filteredRecords.length)
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-6xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {isAdmin ? 'Admin Student Activity Dashboard' : 'Student Work Recapitulation'}
              </h2>
              {isAdmin && <ShieldCheck className="w-6 h-6 text-emerald-600" />}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              {isAdmin
                ? 'Live teacher collection of all students’ chapter activities, scores, and Q1–Q5 Right/Wrong answers across devices.'
                : 'View your recorded activity scores and quiz answers, or sign in as Teacher Admin to collect all student records.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Close Recapitulation Menu"
            className="w-10 h-10 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-extrabold transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin / Auth Status Banner */}
        <div className="rounded-2xl bg-sky-50/90 border border-sky-200 px-4 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <div className="text-slate-700">
            {isAdmin ? (
              <span className="text-emerald-800">
                Signed in as Admin ({user?.email}) · Showing all submitted student results in real
                time.
              </span>
            ) : user ? (
              <span>
                Signed in as <strong>{user.email}</strong> (Student View — showing your own cloud
                results). Teacher Admin access requires <strong>{ADMIN_EMAIL}</strong>.
              </span>
            ) : (
              <span>
                Local device mode. Sign in with Teacher Admin Google account (
                <strong>{ADMIN_EMAIL}</strong>) to collect all students&apos; results.
              </span>
            )}
            {cloudError && (
              <div className="text-rose-700 mt-1" role="alert">
                <p>{cloudError}</p>
                {cloudError.includes('Authorized Domains') && (
                  <a
                    href={FIREBASE_AUTH_SETTINGS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 underline text-sky-700 hover:text-sky-900"
                  >
                    Open Firebase Authorized Domains Settings →
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isAdmin && (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{user ? 'Switch Account' : 'Teacher Admin Sign-In'}</span>
              </button>
            )}
            {user && (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters, Summary & Export Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-amber-900/10">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
            <span>
              Records: <strong className="text-slate-950">{filteredRecords.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>
              Avg Score: <strong className="text-amber-800">{avgScore}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>
              Avg Quiz: <strong className="text-emerald-700">{avgCorrect} / 5</strong>
            </span>

            <div className="flex items-center gap-2 ml-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter name / absen..."
                  aria-label="Filter by student name or absen"
                  className="pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 w-40 sm:w-44"
                />
              </div>

              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                aria-label="Filter by class"
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value="ALL">All Classes</option>
                {classOptions.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filteredRecords.length === 0}
              onClick={() => downloadRecapCsv(filteredRecords)}
              className="btn-story px-4 py-2 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV</span>
            </button>

            <button
              type="button"
              disabled={filteredRecords.length === 0}
              onClick={() => downloadRecapExcel(filteredRecords)}
              className="btn-story px-4 py-2 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download Excel (.xls)</span>
            </button>

            {(isAdmin || !user) && records.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto custom-scroll rounded-2xl border border-slate-200 bg-white">
          {filteredRecords.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-base font-bold text-slate-700 mb-1">
                No student activity records found.
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                {isAdmin
                  ? 'Students who sign in with Google and complete chapters or Chapter 5 Quiz will appear here automatically.'
                  : 'Enter a student’s Name, Class, and Absen Number on the home screen, sign in with Google, and complete chapters or the quiz to save records.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
              <thead className="bg-slate-100 text-slate-700 font-extrabold sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-3 border-b border-slate-200">#</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Name</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Class</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Absen</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Chapters</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Score</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q1</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q2</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q3</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q4</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q5</th>
                  <th className="py-2.5 px-3 border-b border-slate-200 text-center">Quiz</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Updated</th>
                  {(isAdmin || !user) && (
                    <th className="py-2.5 px-2 border-b border-slate-200 text-center">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredRecords.map((rec, idx) => {
                  const chaptersCount =
                    rec.completedChapters && rec.completedChapters.length > 0
                      ? rec.completedChapters.length
                      : rec.answers.length > 0
                        ? 5
                        : 0;
                  const canDelete = isAdmin || rec.source !== 'cloud';

                  return (
                    <tr key={rec.id} className="hover:bg-amber-50/50">
                      <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{rec.name}</div>
                        {rec.studentEmail && (
                          <div className="text-[11px] font-medium text-slate-500">
                            {rec.studentEmail}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{rec.className}</td>
                      <td className="py-2.5 px-3">{rec.absenNumber}</td>
                      <td className="py-2.5 px-3 font-bold text-sky-700">{chaptersCount}/5</td>
                      <td className="py-2.5 px-3 font-bold text-amber-800">{rec.score}</td>
                      {[1, 2, 3, 4, 5].map((qNum) => {
                        const ans = rec.answers.find((a) => a.questionNumber === qNum);
                        if (!ans) {
                          return (
                            <td key={qNum} className="py-2.5 px-2 text-center text-slate-400">
                              -
                            </td>
                          );
                        }
                        return (
                          <td
                            key={qNum}
                            title={`Answer ${ans.selectedLetter}: ${ans.selectedText}`}
                            className={`py-2.5 px-2 text-center font-bold ${
                              ans.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {ans.isCorrect ? '✓ Right' : '✗ Wrong'}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-center font-extrabold text-slate-900">
                        {rec.correctCount}/{rec.totalQuestions}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {rec.completedAt}
                      </td>
                      {(isAdmin || !user) && (
                        <td className="py-2.5 px-2 text-center">
                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(rec)}
                              aria-label={`Delete record for ${rec.name}`}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Delete row"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
