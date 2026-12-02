import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  LogIn,
  Moon,
  Shield,
  Sun,
  Users
} from 'lucide-react';
import mentoringPhoto from '../assets/images/edusparc_character_mentoring_1796217657296.jpg';
import { PANCASILA_DIMENSIONS, SCHOOL_INFO } from '../data/edusparcCatalog';
import { DashboardTab, UserRoleView } from '../types/edusparc';
import { ResilientImage } from './ResilientImage';

interface PortalLandingProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onEnterWorkspace: (role: UserRoleView, initialTab?: DashboardTab) => void;
  onGoogleLogin: () => void;
  authLoading: boolean;
  authError: string | null;
  totalStudents: number;
  totalPositiveLogs: number;
  totalNegativeLogs: number;
  avgPoints: number;
}

export const PortalLanding: React.FC<PortalLandingProps> = ({
  darkMode,
  onToggleDarkMode,
  onEnterWorkspace,
  onGoogleLogin,
  authLoading,
  authError,
  totalStudents,
  totalPositiveLogs,
  totalNegativeLogs,
  avgPoints
}) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* Zone 1-2-3 Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#beranda"
            className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            EDUSPARC
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#tentang"
              className="hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tentang
            </a>
            <a
              href="#alur-sistem"
              className="hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Alur Sistem
            </a>
            <a
              href="#dimensi-karakter"
              className="hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Dimensi Karakter
            </a>
            <a
              href="#panduan"
              className="hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Panduan
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('guru', 'overview')}
              className="px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buka Dasbor
            </button>
          </div>
        </div>
      </header>

      <main id="beranda">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <ResilientImage
                    src={SCHOOL_INFO.crestUrl}
                    alt="Logo Resmi SMP Negeri 4 Jember"
                    className="w-10 h-10 object-contain shrink-0"
                  />
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span>{SCHOOL_INFO.schoolName}</span>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    <span>{SCHOOL_INFO.academicYear}</span>
                  </div>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-5 max-w-2xl"
                  style={{
                    fontSize: 'clamp(2rem, 3.6vw, 3.15rem)',
                    textWrap: 'balance'
                  }}
                >
                  Sistem Pemantauan Perkembangan Karakter &amp; Kedisiplinan Siswa
                </h1>

                <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-[65ch] mb-8">
                  EDUSPARC membantu guru, wali kelas, dan guru Bimbingan Konseling SMP
                  Negeri 4 Jember mencatat apresiasi prestasi, perilaku positif, serta
                  tindak lanjut kedisiplinan peserta didik secara transparan dan
                  terstruktur.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('guru', 'overview')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Masuk Portal Guru &amp; BK</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('siswa', 'student_portal')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Portal Mawas Diri Siswa</span>
                  </button>

                  <button
                    type="button"
                    onClick={onGoogleLogin}
                    disabled={authLoading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{authLoading ? 'Menghubungkan...' : 'Login Akun Belajar.id'}</span>
                  </button>
                </div>

                {authError && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 max-w-xl">
                    {authError}
                  </p>
                )}

                <div className="flex items-center gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{SCHOOL_INFO.accreditation}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onToggleDarkMode}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {darkMode ? (
                      <>
                        <Sun className="w-3.5 h-3.5" />
                        <span>Tampilan Terang</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" />
                        <span>Tampilan Gelap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
                <div className="relative flex-1 min-h-[280px] lg:min-h-0">
                  <ResilientImage
                    src={mentoringPhoto}
                    alt="Guru SMPN 4 Jember membimbing siswa dengan jurnal perkembangan karakter EDUSPARC"
                    className="w-full h-full lg:h-full object-cover"
                    fallbackLabel="Pembinaan Karakter Siswa SMPN 4 Jember"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <p className="text-xs font-medium text-sky-200">
                      Pendampingan Terstruktur · Wali Kelas &amp; Guru BK
                    </p>
                    <p className="text-sm font-semibold">
                      Jurnal Apresiasi dan Kedisiplinan Terintegrasi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Summary Strip directly below hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Siswa Sampel Aktif
              </p>
              <p className="mt-1 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
                {totalStudents}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Kelas 7, 8, dan 9
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Catatan Apresiasi (+)
              </p>
              <p className="mt-1 text-2xl font-display font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {totalPositiveLogs}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Prestasi &amp; teladan harian
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Catatan Kedisiplinan (-)
              </p>
              <p className="mt-1 text-2xl font-display font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {totalNegativeLogs}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Terpantau untuk pembinaan
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rata-rata Skor Karakter
              </p>
              <p className="mt-1 text-2xl font-display font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {avgPoints}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Skala dasar poin 100
              </p>
            </div>
          </div>
        </section>

        {/* Tentang & Alur Sistem */}
        <section
          id="tentang"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] py-14"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-2">
                Tujuan &amp; Manfaat Sistem
              </p>
              <h2
                className="font-display font-bold text-slate-900 dark:text-white text-2xl sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Arsip Perilaku Akurat untuk Pembinaan yang Adil dan Membangun
              </h2>
            </div>

            <div id="alur-sistem" className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]">
                <ClipboardCheck className="w-6 h-6 text-sky-700 dark:text-sky-400 mb-4" />
                <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
                  01. Pencatatan Real-Time oleh Guru
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-4">
                  Guru mata pelajaran, guru piket, dan wali kelas mencatat perilaku positif
                  maupun pelanggaran tata tertib langsung dari ruang kelas dengan standar
                  poin resmi sekolah.
                </p>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('guru', 'record')}
                  className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer"
                >
                  Coba Formulir Catat Perilaku →
                </button>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]">
                <Award className="w-6 h-6 text-sky-700 dark:text-sky-400 mb-4" />
                <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
                  02. Apresiasi &amp; Rapor Karakter
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-4">
                  Setiap poin apresiasi menambah rekam jejak prestasi siswa pada enam
                  dimensi Profil Pelajar Pancasila dan dapat dicetak menjadi Rapor Karakter
                  resmi.
                </p>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('wali_kelas', 'students')}
                  className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer"
                >
                  Lihat Direktori &amp; Rapor Siswa →
                </button>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]">
                <Shield className="w-6 h-6 text-sky-700 dark:text-sky-400 mb-4" />
                <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
                  03. Tindak Lanjut BK &amp; Mawas Diri
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-4">
                  Siswa dengan penurunan skor otomatis terdeteksi untuk sesi pembinaan
                  terjadwal oleh Guru BK, sementara siswa dapat melakukan refleksi diri di
                  portal pribadi.
                </p>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('bk', 'counseling')}
                  className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer"
                >
                  Buka Jadwal Pembinaan BK →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 6 Dimensi Profil Pelajar Pancasila */}
        <section id="dimensi-karakter" className="max-w-6xl mx-auto px-6 py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-2">
                Kurikulum Merdeka · Profil Pelajar Pancasila
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
                Enam Dimensi Penilaian Karakter EDUSPARC
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterWorkspace('guru', 'catalog')}
              className="text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Buka Katalog Poin Lengkap →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PANCASILA_DIMENSIONS.map((dim, idx) => (
              <div
                key={dim.name}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400 mb-2">
                  0{idx + 1}. Dimensi Karakter
                </p>
                <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1.5">
                  {dim.name}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {dim.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Panduan Peran Pengguna */}
        <section
          id="panduan"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] py-14"
        >
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-6">
              Akses Cepat Berdasarkan Peran Sekolah
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 mb-3">
                    <Users className="w-5 h-5" />
                    <span className="text-sm font-semibold">Guru &amp; Wali Kelas</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                    Input apresiasi prestasi, catat kedisiplinan harian, pantau siswa per
                    kelas, dan unduh rekap CSV rapor karakter.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('guru', 'overview')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
                >
                  Masuk sebagai Guru / Wali Kelas
                </button>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 mb-3">
                    <Shield className="w-5 h-5" />
                    <span className="text-sm font-semibold">Guru Bimbingan Konseling</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                    Pantau siswa dengan ambang poin perhatian, jadwalkan sesi konseling,
                    dan dokumentasikan komitmen tindak lanjut.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('bk', 'counseling')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Masuk sebagai Guru BK
                </button>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 mb-3">
                    <BookOpen className="w-5 h-5" />
                    <span className="text-sm font-semibold">Peserta Didik</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
                    Tinjau skor karakter pribadi, riwayat catatan positif dan pembinaan,
                    serta tulis jurnal refleksi dan komitmen diri.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('siswa', 'student_portal')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Masuk Portal Siswa
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ResilientImage
              src={SCHOOL_INFO.crestUrl}
              alt="Logo SMPN 4 Jember"
              className="w-8 h-8 object-contain"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {SCHOOL_INFO.schoolName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {SCHOOL_INFO.address}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            EDUSPARC · Sistem Pemantauan Karakter Siswa SMPN 4 Jember
          </p>
        </div>
      </footer>
    </div>
  );
};
