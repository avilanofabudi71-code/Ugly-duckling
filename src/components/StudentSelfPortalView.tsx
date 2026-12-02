import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import { PANCASILA_DIMENSIONS } from '../data/edusparcCatalog';
import {
  BehaviorLog,
  StudentProfile,
  StudentReflection
} from '../types/edusparc';

interface StudentSelfPortalViewProps {
  students: StudentProfile[];
  logs: BehaviorLog[];
  reflections: StudentReflection[];
  onSubmitReflection: (
    student: StudentProfile,
    reflectionText: string,
    commitmentGoal: string
  ) => Promise<void>;
}

export const StudentSelfPortalView: React.FC<StudentSelfPortalViewProps> = ({
  students,
  logs,
  reflections,
  onSubmitReflection
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? ''
  );
  const [reflectionText, setReflectionText] = useState('');
  const [commitmentGoal, setCommitmentGoal] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? students[0] ?? null,
    [students, selectedStudentId]
  );

  const studentLogs = useMemo(() => {
    if (!activeStudent) return [];
    return logs.filter((l) => l.studentId === activeStudent.id);
  }, [logs, activeStudent]);

  const studentReflections = useMemo(() => {
    if (!activeStudent) return [];
    return reflections.filter((r) => r.studentId === activeStudent.id);
  }, [reflections, activeStudent]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !reflectionText.trim() || !commitmentGoal.trim()) return;
    setSaving(true);
    try {
      await onSubmitReflection(
        activeStudent,
        reflectionText.trim(),
        commitmentGoal.trim()
      );
      setReflectionText('');
      setCommitmentGoal('');
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  if (!activeStudent) {
    return (
      <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
        Belum ada data peserta didik yang tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Student Switcher Bar */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Portal Mawas Diri &amp; Refleksi Karakter Siswa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sarana siswa memantau rekam jejak perilaku pribadi dan menulis komitmen
            perbaikan diri
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="student-portal-picker"
            className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
          >
            Tinjau Akun Siswa:
          </label>
          <select
            id="student-portal-picker"
            value={activeStudent.id}
            onChange={(e) => {
              setSelectedStudentId(e.target.value);
              setSavedNotice(false);
            }}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.className})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Personal Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Skor Karakter Saya</p>
          <p className="mt-1.5 text-3xl font-display font-bold font-mono-num text-sky-700 dark:text-sky-400">
            {activeStudent.totalPoints}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Predikat: <strong className="text-slate-800 dark:text-slate-100">{activeStudent.status}</strong>
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Poin Apresiasi (+)</p>
          <p className="mt-1.5 text-3xl font-display font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
            +{activeStudent.positivePoints}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Dari prestasi &amp; perilaku baik
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Catatan Disiplin (-)</p>
          <p className="mt-1.5 text-3xl font-display font-bold font-mono-num text-amber-700 dark:text-amber-400">
            -{activeStudent.negativePoints}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Evaluasi tata tertib
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Persentase Kehadiran</p>
          <p className="mt-1.5 text-3xl font-display font-bold font-mono-num text-slate-900 dark:text-white">
            {activeStudent.attendanceRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            NIS {activeStudent.nis} · Kelas {activeStudent.className}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Personal History & Dimensions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-4">
              Riwayat Catatan Saya
            </h3>
            {studentLogs.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada catatan khusus yang masuk pada periode ini. Pertahankan sikap
                disiplin Anda.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {studentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {log.indicatorTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {log.recordedDate} · {log.dimension} · Dicatat oleh{' '}
                        {log.recordedByName}
                      </p>
                      {log.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {log.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`font-mono-num text-xs font-semibold shrink-0 ${
                        log.type === 'positive'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {log.pointsDelta > 0 ? `+${log.pointsDelta}` : log.pointsDelta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-4 h-4 text-sky-700 dark:text-sky-400" />
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Pencapaian Enam Dimensi Karakter
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PANCASILA_DIMENSIONS.map((dim) => {
                const count = studentLogs.filter((l) => l.dimension === dim.name).length;
                return (
                  <div
                    key={dim.name}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {dim.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {count} catatan tercatat
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Self-Reflection Journal */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <div>
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Jurnal Refleksi &amp; Komitmen Diri
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tuliskan evaluasi diri dan target sikap positif minggu ini
            </p>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Refleksi karakter Anda berhasil disimpan.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Refleksi Sikap &amp; Kebiasaan
              </label>
              <textarea
                rows={3}
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                required
                maxLength={600}
                placeholder="Hal baik apa yang sudah saya lakukan, dan apa yang perlu saya perbaiki?"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Komitmen Nyata Minggu Ini
              </label>
              <input
                type="text"
                value={commitmentGoal}
                onChange={(e) => setCommitmentGoal(e.target.value)}
                required
                maxLength={200}
                placeholder="Contoh: Hadir 15 menit sebelum bel dan aktif piket kelas"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Refleksi Pribadi'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Catatan Refleksi Tersimpan ({studentReflections.length})
            </p>
            {studentReflections.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Belum ada refleksi yang ditulis.
              </p>
            ) : (
              studentReflections.map((ref) => (
                <div
                  key={ref.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                >
                  <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
                    {ref.reflectionText}
                  </p>
                  <p className="text-sky-700 dark:text-sky-400 font-medium">
                    Komitmen: {ref.commitmentGoal}
                  </p>
                  <p className="text-slate-400 font-mono-num">{ref.createdAtIso}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
