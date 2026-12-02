import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { BEHAVIOR_INDICATORS, CLASS_OPTIONS } from '../data/edusparcCatalog';
import { BehaviorLog, BehaviorType, StudentProfile } from '../types/edusparc';

interface RecordBehaviorViewProps {
  students: StudentProfile[];
  preselectedStudentId?: string | null;
  preselectedIndicatorCode?: string | null;
  onSubmitBehavior: (
    student: StudentProfile,
    entry: Omit<BehaviorLog, 'id' | 'recordedByUid' | 'recordedByName' | 'recordedByEmail'>
  ) => Promise<void>;
  onScheduleBkFromRecord: (student: StudentProfile) => void;
}

export const RecordBehaviorView: React.FC<RecordBehaviorViewProps> = ({
  students,
  preselectedStudentId,
  preselectedIndicatorCode,
  onSubmitBehavior,
  onScheduleBkFromRecord
}) => {
  const [classFilter, setClassFilter] = useState<string>('Semua');
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    preselectedStudentId || students[0]?.id || ''
  );
  const [behaviorType, setBehaviorType] = useState<BehaviorType>('positive');
  const [indicatorCode, setIndicatorCode] = useState<string>('POS-01');
  const [location, setLocation] = useState('Ruang Kelas');
  const [recordedDate, setRecordedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    student: StudentProfile;
    delta: number;
    newTotal: number;
  } | null>(null);

  useEffect(() => {
    if (preselectedStudentId) {
      setSelectedStudentId(preselectedStudentId);
    }
  }, [preselectedStudentId]);

  useEffect(() => {
    if (preselectedIndicatorCode) {
      const found = BEHAVIOR_INDICATORS.find((i) => i.code === preselectedIndicatorCode);
      if (found) {
        setBehaviorType(found.type);
        setIndicatorCode(found.code);
      }
    }
  }, [preselectedIndicatorCode]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchClass = classFilter === 'Semua' || s.className === classFilter;
      const matchQuery =
        !q || s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q);
      return matchClass && matchQuery;
    });
  }, [students, classFilter, studentQuery]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? filteredStudents[0] ?? null,
    [students, selectedStudentId, filteredStudents]
  );

  const availableIndicators = useMemo(
    () => BEHAVIOR_INDICATORS.filter((i) => i.type === behaviorType),
    [behaviorType]
  );

  const selectedIndicator = useMemo(
    () =>
      availableIndicators.find((i) => i.code === indicatorCode) ??
      availableIndicators[0],
    [availableIndicators, indicatorCode]
  );

  const handleTypeSwitch = (nextType: BehaviorType) => {
    setBehaviorType(nextType);
    const first = BEHAVIOR_INDICATORS.find((i) => i.type === nextType);
    if (first) setIndicatorCode(first.code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedIndicator) return;
    setSubmitting(true);
    try {
      await onSubmitBehavior(selectedStudent, {
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        className: selectedStudent.className,
        studentEmail: selectedStudent.studentEmail,
        type: selectedIndicator.type,
        dimension: selectedIndicator.dimension,
        indicatorCode: selectedIndicator.code,
        indicatorTitle: selectedIndicator.title,
        pointsDelta: selectedIndicator.pointsDelta,
        description:
          description.trim() || selectedIndicator.description,
        location: location.trim() || 'Lingkungan Sekolah',
        recordedDate,
        status: selectedIndicator.type === 'positive' ? 'Diverifikasi' : 'Tercatat'
      });

      const predictedTotal =
        selectedStudent.totalPoints + selectedIndicator.pointsDelta;
      setFeedback({
        student: selectedStudent,
        delta: selectedIndicator.pointsDelta,
        newTotal: predictedTotal
      });
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
        <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
          1. Pilih Peserta Didik
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Cari berdasarkan nama atau NIS lalu pilih siswa yang akan dicatat
        </p>

        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Cari nama / NIS..."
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
        </div>

        <div className="flex-1 max-h-[420px] overflow-y-auto edusparc-scroll divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
          {filteredStudents.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Tidak ada siswa yang sesuai pencarian.
            </div>
          ) : (
            filteredStudents.map((stu) => {
              const isSelected = selectedStudent?.id === stu.id;
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => {
                    setSelectedStudentId(stu.id);
                    setFeedback(null);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-950/60'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {stu.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-num">NIS {stu.nis}</span> · Kelas{' '}
                      {stu.className} · {stu.status}
                    </p>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white shrink-0">
                    {stu.totalPoints}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
          2. Formulir Pencatatan Karakter &amp; Kedisiplinan
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Pilih jenis catatan dan butir indikator resmi SMP Negeri 4 Jember
        </p>

        {feedback && (
          <div className="mb-5 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                  Catatan perilaku untuk {feedback.student.name} berhasil disimpan.
                </p>
                <p className="mt-1 text-emerald-800 dark:text-emerald-300">
                  Perubahan poin:{' '}
                  <span className="font-mono-num font-semibold">
                    {feedback.delta > 0 ? `+${feedback.delta}` : feedback.delta}
                  </span>{' '}
                  · Skor karakter kini{' '}
                  <span className="font-mono-num font-semibold">{feedback.newTotal}</span>
                </p>
                {feedback.newTotal < 90 && (
                  <button
                    type="button"
                    onClick={() => onScheduleBkFromRecord(feedback.student)}
                    className="mt-2 font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Skor di bawah ambang perhatian — Jadwalkan Pembinaan BK →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {selectedStudent && (
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {selectedStudent.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  NIS {selectedStudent.nis} · Kelas {selectedStudent.className} ·{' '}
                  {selectedStudent.status}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Skor Saat Ini</p>
                <p className="font-mono-num text-lg font-bold text-sky-700 dark:text-sky-400">
                  {selectedStudent.totalPoints}
                </p>
              </div>
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Jenis Catatan Perilaku
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => handleTypeSwitch('positive')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  behaviorType === 'positive'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Apresiasi Positif (+)
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('negative')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  behaviorType === 'negative'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Catatan Kedisiplinan (-)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="indicator-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Indikator Karakter / Tata Tertib
            </label>
            <select
              id="indicator-select"
              value={selectedIndicator?.code ?? ''}
              onChange={(e) => setIndicatorCode(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              {availableIndicators.map((ind) => (
                <option key={ind.code} value={ind.code}>
                  [{ind.code}] {ind.title} (
                  {ind.pointsDelta > 0 ? `+${ind.pointsDelta}` : ind.pointsDelta} poin)
                </option>
              ))}
            </select>
            {selectedIndicator && (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Dimensi: <strong className="font-medium">{selectedIndicator.dimension}</strong>{' '}
                · Dampak:{' '}
                <span className="font-mono-num font-semibold">
                  {selectedIndicator.pointsDelta > 0
                    ? `+${selectedIndicator.pointsDelta}`
                    : selectedIndicator.pointsDelta}{' '}
                  poin
                </span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="record-date"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tanggal Kejadian
              </label>
              <input
                id="record-date"
                type="date"
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <div>
              <label
                htmlFor="record-location"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Lokasi di Sekolah
              </label>
              <input
                id="record-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={80}
                placeholder="Misal: Ruang Kelas 8A, Perpustakaan"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="record-description"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Uraian Kronologi / Catatan Guru
            </label>
            <textarea
              id="record-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={400}
              placeholder="Tuliskan konteks kejadian atau apresiasi spesifik untuk arsip pembinaan..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={!selectedStudent || submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Menyimpan Catatan...' : 'Simpan Catatan Karakter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
