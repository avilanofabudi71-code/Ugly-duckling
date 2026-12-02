import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle, Plus } from 'lucide-react';
import {
  CounselingSession,
  CounselingStatus,
  StudentProfile
} from '../types/edusparc';

interface CounselingViewProps {
  students: StudentProfile[];
  sessions: CounselingSession[];
  preselectedStudentId?: string | null;
  onCreateSession: (
    session: Omit<CounselingSession, 'id' | 'counselorUid' | 'counselorName'>
  ) => Promise<void>;
  onUpdateSessionStatus: (
    sessionId: string,
    status: CounselingStatus,
    outcomeNotes: string
  ) => Promise<void>;
}

const SESSION_STATUS_COLOR: Record<CounselingStatus, string> = {
  Terjadwal: 'text-sky-700 dark:text-sky-400',
  Berjalan: 'text-amber-700 dark:text-amber-400',
  Selesai: 'text-emerald-700 dark:text-emerald-400'
};

export const CounselingView: React.FC<CounselingViewProps> = ({
  students,
  sessions,
  preselectedStudentId,
  onCreateSession,
  onUpdateSessionStatus
}) => {
  const priorityStudents = useMemo(
    () =>
      students
        .filter((s) => s.totalPoints < 95)
        .sort((a, b) => a.totalPoints - b.totalPoints),
    [students]
  );

  const [studentId, setStudentId] = useState<string>(
    preselectedStudentId || priorityStudents[0]?.id || students[0]?.id || ''
  );
  const [topic, setTopic] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [scheduledDate, setScheduledDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);

  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === studentId);
    if (!stu || !topic.trim() || !actionPlan.trim()) return;
    setSubmitting(true);
    try {
      await onCreateSession({
        studentId: stu.id,
        studentName: stu.name,
        className: stu.className,
        studentEmail: stu.studentEmail,
        topic: topic.trim(),
        actionPlan: actionPlan.trim(),
        scheduledDate,
        status: 'Terjadwal',
        outcomeNotes: ''
      });
      setTopic('');
      setActionPlan('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Priority Attention Banner List */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
          Peserta Didik Prioritas Pembinaan
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Siswa dengan skor karakter di bawah 95 poin yang direkomendasikan untuk
          pendampingan wali kelas dan Guru BK
        </p>

        {priorityStudents.length === 0 ? (
          <p className="text-xs text-emerald-700 dark:text-emerald-400">
            Seluruh siswa saat ini berada pada kategori Baik atau Teladan.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {priorityStudents.map((stu) => (
              <div
                key={stu.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {stu.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kelas {stu.className} · {stu.status}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-num text-base font-bold text-rose-700 dark:text-rose-400">
                    {stu.totalPoints}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStudentId(stu.id)}
                    className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Pilih Siswa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Counseling Session Form */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Plus className="w-4 h-4 text-sky-700 dark:text-sky-400" />
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Jadwalkan Sesi Pembinaan
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Dokumentasikan rencana pendampingan dan target perbaikan siswa
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Peserta Didik
              </label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Kelas {s.className} · {s.totalPoints} poin)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Topik Pembinaan / Konseling
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                maxLength={140}
                placeholder="Misal: Pembinaan Ketepatan Waktu Hadir Pagi"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Tanggal Terjadwal
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Rencana Tindak Lanjut
              </label>
              <textarea
                rows={3}
                value={actionPlan}
                onChange={(e) => setActionPlan(e.target.value)}
                required
                maxLength={500}
                placeholder="Langkah pembinaan bersama wali kelas, siswa, dan orang tua..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Menjadwalkan...' : 'Simpan Jadwal Pembinaan'}
            </button>
          </form>
        </div>

        {/* Active & Completed Counseling Sessions */}
        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
            Daftar Agenda &amp; Riwayat Konseling BK
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Perbarui catatan hasil pembinaan sebelum menandai sesi selesai
          </p>

          {sessions.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Belum ada agenda pembinaan BK yang tercatat.
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((ses) => {
                const draftNote =
                  editingNotes[ses.id] ?? ses.outcomeNotes ?? '';
                const isDone = ses.status === 'Selesai';
                return (
                  <div
                    key={ses.id}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {ses.topic}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {ses.studentName} · Kelas {ses.className} ·{' '}
                          <span className="inline-flex items-center gap-1 font-mono-num">
                            <Calendar className="w-3 h-3" />
                            {ses.scheduledDate}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          SESSION_STATUS_COLOR[ses.status]
                        }`}
                      >
                        {ses.status}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <strong className="font-medium text-slate-800 dark:text-slate-100">
                        Rencana:
                      </strong>{' '}
                      {ses.actionPlan}
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      {isDone ? (
                        <div className="flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <p>
                            <strong className="font-semibold">Hasil Pembinaan:</strong>{' '}
                            {ses.outcomeNotes || 'Pembinaan selesai dilaksanakan.'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={draftNote}
                            onChange={(e) =>
                              setEditingNotes((prev) => ({
                                ...prev,
                                [ses.id]: e.target.value
                              }))
                            }
                            maxLength={500}
                            placeholder="Catat perkembangan atau hasil kesepakatan siswa..."
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Pembimbing: {ses.counselorName}
                            </span>
                            <div className="flex items-center gap-2">
                              {ses.status === 'Terjadwal' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateSessionStatus(
                                      ses.id,
                                      'Berjalan',
                                      draftNote
                                    )
                                  }
                                  className="px-3 py-1 text-xs font-semibold rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Mulai Pembinaan
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateSessionStatus(
                                    ses.id,
                                    'Selesai',
                                    draftNote || 'Pembinaan selesai dan terpantau membaik.'
                                  )
                                }
                                className="px-3 py-1 text-xs font-semibold rounded-md bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                              >
                                Tandai Selesai
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
