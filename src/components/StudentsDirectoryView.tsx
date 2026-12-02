import React, { useMemo, useState } from 'react';
import { Download, Plus, Printer, Search, X } from 'lucide-react';
import { CLASS_OPTIONS, PANCASILA_DIMENSIONS, SCHOOL_INFO } from '../data/edusparcCatalog';
import { BehaviorLog, CharacterStatus, StudentProfile } from '../types/edusparc';
import { ResilientImage } from './ResilientImage';

interface StudentsDirectoryViewProps {
  students: StudentProfile[];
  logs: BehaviorLog[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string | null) => void;
  onAddStudent: (student: Omit<StudentProfile, 'id' | 'createdByUid'>) => Promise<void>;
  onRecordForStudent: (studentId: string) => void;
}

const STATUS_STYLE: Record<CharacterStatus, string> = {
  Teladan: 'text-emerald-700 dark:text-emerald-400',
  Baik: 'text-sky-700 dark:text-sky-400',
  'Perlu Perhatian': 'text-amber-700 dark:text-amber-400',
  'Pembinaan BK': 'text-rose-700 dark:text-rose-400'
};

export const StudentsDirectoryView: React.FC<StudentsDirectoryViewProps> = ({
  students,
  logs,
  selectedStudentId,
  onSelectStudent,
  onAddStudent,
  onRecordForStudent
}) => {
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newNis, setNewNis] = useState('');
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('7A');
  const [newGender, setNewGender] = useState<'L' | 'P'>('L');
  const [newEmail, setNewEmail] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchQuery =
        !q || s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q);
      const matchClass = classFilter === 'Semua' || s.className === classFilter;
      const matchStatus = statusFilter === 'Semua' || s.status === statusFilter;
      return matchQuery && matchClass && matchStatus;
    });
  }, [students, query, classFilter, statusFilter]);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const activeStudentLogs = useMemo(() => {
    if (!activeStudent) return [];
    return logs.filter((l) => l.studentId === activeStudent.id);
  }, [logs, activeStudent]);

  const handleExportCsv = () => {
    const headers = [
      'NIS',
      'Nama Lengkap',
      'Kelas',
      'L/P',
      'Poin Awal',
      'Apresiasi (+)',
      'Pembinaan (-)',
      'Skor Akhir',
      'Predikat Karakter',
      'Kehadiran (%)'
    ];
    const rows = filteredStudents.map((s) => [
      s.nis,
      `"${s.name.replace(/"/g, '""')}"`,
      s.className,
      s.gender,
      s.basePoints,
      s.positivePoints,
      s.negativePoints,
      s.totalPoints,
      `"${s.status}"`,
      s.attendanceRate
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EDUSPARC_Rekap_Karakter_SMPN4Jember_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNis.trim() || !newName.trim()) return;
    setSavingStudent(true);
    try {
      await onAddStudent({
        nis: newNis.trim(),
        name: newName.trim(),
        className: newClass,
        gender: newGender,
        basePoints: 100,
        positivePoints: 0,
        negativePoints: 0,
        totalPoints: 100,
        status: 'Baik',
        attendanceRate: 100,
        studentEmail: newEmail.trim()
      });
      setNewNis('');
      setNewName('');
      setNewEmail('');
      setShowAddModal(false);
    } finally {
      setSavingStudent(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau NIS siswa..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter kelas"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option value="Semua">Semua Kelas</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                Kelas {cls}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter predikat"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option value="Semua">Semua Predikat</option>
            <option value="Teladan">Teladan</option>
            <option value="Baik">Baik</option>
            <option value="Perlu Perhatian">Perlu Perhatian</option>
            <option value="Pembinaan BK">Pembinaan BK</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Siswa</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Data siswa tidak ditemukan untuk filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setClassFilter('Semua');
                setStatusFilter('Semua');
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-400 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              Atur Ulang Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5">NIS</th>
                  <th className="py-3 px-4">Nama Peserta Didik</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4 text-right">Apresiasi (+)</th>
                  <th className="py-3 px-4 text-right">Disiplin (-)</th>
                  <th className="py-3 px-4 text-right">Skor Akhir</th>
                  <th className="py-3 px-4">Predikat</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredStudents.map((stu) => (
                  <tr
                    key={stu.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-2.5 px-5 font-mono-num text-xs text-slate-500 dark:text-slate-400">
                      {stu.nis}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">
                      {stu.name}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {stu.className} · {stu.gender}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-xs text-emerald-700 dark:text-emerald-400">
                      +{stu.positivePoints}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-xs text-rose-700 dark:text-rose-400">
                      -{stu.negativePoints}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num font-semibold text-slate-900 dark:text-white">
                      {stu.totalPoints}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-semibold">
                      <span className={STATUS_STYLE[stu.status]}>{stu.status}</span>
                    </td>
                    <td className="py-2.5 px-5 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(stu.id)}
                        className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Rapor
                      </button>
                      <button
                        type="button"
                        onClick={() => onRecordForStudent(stu.id)}
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        + Catat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Daftarkan Peserta Didik Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  NIS (Nomor Induk Siswa)
                </label>
                <input
                  type="text"
                  value={newNis}
                  onChange={(e) => setNewNis(e.target.value)}
                  required
                  minLength={3}
                  maxLength={20}
                  placeholder="Contoh: 24011"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder="Nama lengkap sesuai dapodik"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Kelas
                  </label>
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        Kelas {cls}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value === 'P' ? 'P' : 'L')}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Email Belajar.id Siswa (Opsional)
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  maxLength={120}
                  placeholder="nama@smpn4jbr.belajar.id"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {savingStudent ? 'Menyimpan...' : 'Simpan Data Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Student Character Report Modal */}
      {activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden my-auto">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                  Rapor Perkembangan Karakter Siswa
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  NIS {activeStudent.nis} · Kelas {activeStudent.className}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Rapor</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStudent(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  aria-label="Tutup rapor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              id="print-rapor-area"
              className="p-6 max-h-[75vh] overflow-y-auto edusparc-scroll space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <ResilientImage
                    src={SCHOOL_INFO.crestUrl}
                    alt="Logo SMPN 4 Jember"
                    className="w-11 h-11 object-contain"
                  />
                  <div>
                    <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      {SCHOOL_INFO.schoolName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Laporan Karakter EDUSPARC · {SCHOOL_INFO.academicYear}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Predikat Saat Ini
                  </p>
                  <p
                    className={`font-display font-bold text-base ${
                      STATUS_STYLE[activeStudent.status]
                    }`}
                  >
                    {activeStudent.status}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Nama Siswa</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {activeStudent.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    NIS / Kelas
                  </p>
                  <p className="text-sm font-mono-num font-semibold text-slate-900 dark:text-white mt-0.5">
                    {activeStudent.nis} · {activeStudent.className}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Apresiasi / Disiplin
                  </p>
                  <p className="text-sm font-mono-num font-semibold mt-0.5">
                    <span className="text-emerald-700 dark:text-emerald-400">
                      +{activeStudent.positivePoints}
                    </span>{' '}
                    /{' '}
                    <span className="text-rose-700 dark:text-rose-400">
                      -{activeStudent.negativePoints}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Skor Karakter Total
                  </p>
                  <p className="text-lg font-mono-num font-bold text-sky-700 dark:text-sky-400">
                    {activeStudent.totalPoints}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white mb-3">
                  Capaian 6 Dimensi Profil Pelajar Pancasila
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PANCASILA_DIMENSIONS.map((dim) => {
                    const dimLogs = activeStudentLogs.filter(
                      (l) => l.dimension === dim.name
                    );
                    const net = dimLogs.reduce((sum, l) => sum + l.pointsDelta, 0);
                    return (
                      <div
                        key={dim.name}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                          {dim.name}
                        </span>
                        <span
                          className={`font-mono-num text-xs font-semibold ${
                            net > 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : net < 0
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {net > 0 ? `+${net}` : net} poin ({dimLogs.length} catatan)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white mb-3">
                  Riwayat Rekam Jejak Perilaku
                </h4>
                {activeStudentLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                    Belum ada catatan perilaku khusus untuk siswa ini.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {activeStudentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {log.indicatorTitle}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {log.recordedDate} · {log.dimension} · {log.location}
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
