import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';
import { PANCASILA_DIMENSIONS } from '../data/edusparcCatalog';
import { BehaviorLog, CounselingSession, DashboardTab, StudentProfile } from '../types/edusparc';

interface OverviewViewProps {
  students: StudentProfile[];
  logs: BehaviorLog[];
  sessions: CounselingSession[];
  onNavigateTab: (tab: DashboardTab) => void;
  onSelectStudent: (studentId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  students,
  logs,
  sessions,
  onNavigateTab,
  onSelectStudent
}) => {
  const [logFilter, setLogFilter] = useState<'all' | 'positive' | 'negative'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = useMemo(() => {
    const totalStudents = students.length;
    const positiveCount = logs.filter((l) => l.type === 'positive').length;
    const negativeCount = logs.filter((l) => l.type === 'negative').length;
    const avgScore =
      totalStudents > 0
        ? Math.round(students.reduce((acc, s) => acc + s.totalPoints, 0) / totalStudents)
        : 100;
    const activeCounseling = sessions.filter((s) => s.status !== 'Selesai').length;
    return { totalStudents, positiveCount, negativeCount, avgScore, activeCounseling };
  }, [students, logs, sessions]);

  const dimensionStats = useMemo(() => {
    return PANCASILA_DIMENSIONS.map((dim) => {
      const dimLogs = logs.filter((l) => l.dimension === dim.name);
      const pos = dimLogs.filter((l) => l.type === 'positive').length;
      const neg = dimLogs.filter((l) => l.type === 'negative').length;
      return {
        name: dim.name,
        pos,
        neg,
        total: dimLogs.length
      };
    });
  }, [logs]);

  const statusDistribution = useMemo(() => {
    const counts = {
      Teladan: 0,
      Baik: 0,
      'Perlu Perhatian': 0,
      'Pembinaan BK': 0
    };
    for (const stu of students) {
      counts[stu.status] = (counts[stu.status] ?? 0) + 1;
    }
    return counts;
  }, [students]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs
      .filter((log) => (logFilter === 'all' ? true : log.type === logFilter))
      .filter((log) => {
        if (!q) return true;
        return (
          log.studentName.toLowerCase().includes(q) ||
          log.className.toLowerCase().includes(q) ||
          log.indicatorTitle.toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [logs, logFilter, searchQuery]);

  const maxDimTotal = Math.max(1, ...dimensionStats.map((d) => d.total));

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Siswa Terpantau
          </p>
          <p className="mt-2 text-3xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {metrics.totalStudents}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Rata-rata poin karakter:{' '}
            <span className="font-mono-num font-semibold text-sky-700 dark:text-sky-400">
              {metrics.avgScore}
            </span>
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Catatan Apresiasi Positif
          </p>
          <p className="mt-2 text-3xl font-display font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {metrics.positiveCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Prestasi, kejujuran &amp; kedisiplinan
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Catatan Pembinaan Disiplin
          </p>
          <p className="mt-2 text-3xl font-display font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {metrics.negativeCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Arsip tata tertib sekolah
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Agenda Pembinaan BK Aktif
          </p>
          <p className="mt-2 text-3xl font-display font-bold tabular-nums text-rose-700 dark:text-rose-400">
            {metrics.activeCounseling}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('counseling')}
            className="mt-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Lihat jadwal tindak lanjut →
          </button>
        </div>
      </div>

      {/* Analytics Row: Profil Pelajar Pancasila + Sebaran Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Sebaran Catatan per Dimensi Profil Pelajar Pancasila
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Perbandingan catatan positif dan kedisiplinan di setiap dimensi
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {dimensionStats.map((dim) => {
              const posWidth = Math.round((dim.pos / maxDimTotal) * 100);
              const negWidth = Math.round((dim.neg / maxDimTotal) * 100);
              return (
                <div key={dim.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {dim.name}
                    </span>
                    <span className="font-mono-num text-slate-500 dark:text-slate-400">
                      +{dim.pos} positif · {dim.neg} pembinaan
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                    {posWidth > 0 && (
                      <div
                        className="h-full bg-emerald-600 dark:bg-emerald-500"
                        style={{ width: `${posWidth}%` }}
                      />
                    )}
                    {negWidth > 0 && (
                      <div
                        className="h-full bg-amber-500 dark:bg-amber-400"
                        style={{ width: `${negWidth}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Klasifikasi Skor Karakter Siswa
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
              Berdasarkan akumulasi skor awal 100 ditambah poin apresiasi &amp; tata tertib
            </p>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    Teladan (≥ 120 poin)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kandidat duta karakter &amp; apresiasi sekolah
                  </p>
                </div>
                <span className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {statusDistribution.Teladan}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-700 dark:text-sky-400">
                    Baik (95 – 119 poin)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Memenuhi standar tata tertib sekolah
                  </p>
                </div>
                <span className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {statusDistribution.Baik}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                    Perlu Perhatian (80 – 94 poin)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pemantauan intensif oleh wali kelas
                  </p>
                </div>
                <span className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {statusDistribution['Perlu Perhatian']}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                    Pembinaan BK (&lt; 80 poin)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Memerlukan sesi konseling &amp; kolaborasi orang tua
                  </p>
                </div>
                <span className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {statusDistribution['Pembinaan BK']}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('students')}
            className="mt-4 w-full py-2 px-4 text-xs font-semibold text-sky-700 dark:text-sky-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Buka Direktori Lengkap Siswa
          </button>
        </div>
      </div>

      {/* Recent Activity Log Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Log Aktivitas Perilaku Terbaru
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik nama siswa untuk meninjau rapor karakter lengkap
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari siswa atau indikator..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setLogFilter('all')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  logFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setLogFilter('positive')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  logFilter === 'positive'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Apresiasi (+)
              </button>
              <button
                type="button"
                onClick={() => setLogFilter('negative')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  logFilter === 'negative'
                    ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pembinaan (-)
              </button>
            </div>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Belum ada catatan yang sesuai filter pencarian.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('record')}
              className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer"
            >
              Catat Perilaku Pertama
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-4">Peserta Didik</th>
                  <th className="py-3 px-4">Indikator &amp; Dimensi</th>
                  <th className="py-3 px-4">Pencatat</th>
                  <th className="py-3 px-5 text-right">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-5 font-mono-num text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {log.recordedDate}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(log.studentId)}
                        className="font-medium text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-400 text-left cursor-pointer"
                      >
                        {log.studentName}
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Kelas {log.className} · {log.location}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <p className="text-slate-800 dark:text-slate-200 font-medium">
                        {log.indicatorTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {log.dimension} · {log.description || log.status}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {log.recordedByName}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-mono-num font-semibold text-xs ${
                          log.type === 'positive'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {log.type === 'positive' ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {log.pointsDelta > 0 ? `+${log.pointsDelta}` : log.pointsDelta}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
