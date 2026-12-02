import {
  BehaviorIndicator,
  BehaviorLog,
  CharacterStatus,
  CounselingSession,
  PancasilaDimension,
  StudentProfile,
  StudentReflection
} from '../types/edusparc';

export const SCHOOL_INFO = {
  appName: 'EDUSPARC',
  appSubtitle: 'Sistem Pemantauan Perkembangan Karakter Siswa',
  schoolName: 'UPTD Satuan Pendidikan SMP Negeri 4 Jember',
  shortSchoolName: 'SMPN 4 Jember',
  address: 'Jl. Nusa Indah No. 14, Jemberlor, Kec. Patrang, Kab. Jember, Jawa Timur 68118',
  accreditation: 'Akreditasi A · Kurikulum Merdeka',
  academicYear: 'Tahun Pelajaran 2026/2027 · Semester Ganjil',
  crestUrl: '/assets/aistudio/Logo_sniper_hitam__2__1dd85f5d.png'
};

export const PANCASILA_DIMENSIONS: {
  name: PancasilaDimension;
  summary: string;
}[] = [
  {
    name: 'Beriman & Berakhlak Mulia',
    summary: 'Kesalehan spiritual, kejujuran, empati, dan etika sopan santun warga sekolah.'
  },
  {
    name: 'Mandiri & Disiplin',
    summary: 'Kedisiplinan kehadiran, kerapian seragam, serta tanggung jawab belajar mandiri.'
  },
  {
    name: 'Bergotong Royong',
    summary: 'Kepedulian kebersihan lingkungan, piket kelas, OSIS, dan aksi sosial bersama.'
  },
  {
    name: 'Berkebinekaan Global',
    summary: 'Toleransi, menghargai keragaman teman, dan partisipasi literasi budaya.'
  },
  {
    name: 'Bernalar Kritis',
    summary: 'Keaktifan diskusi ilmiah, prestasi akademik, dan pemecahan masalah.'
  },
  {
    name: 'Kreatif',
    summary: 'Inovasi karya seni, mading digital, kewirausahaan siswa, dan ekstrakurikuler.'
  }
];

export const CLASS_OPTIONS = ['7A', '7B', '7C', '8A', '8B', '8C', '9A', '9B', '9C'];

export const BEHAVIOR_INDICATORS: BehaviorIndicator[] = [
  // Apresiasi Positif (+)
  {
    code: 'POS-01',
    title: 'Aktif Ibadah Berjamaah & Kegiatan Keagamaan',
    type: 'positive',
    dimension: 'Beriman & Berakhlak Mulia',
    pointsDelta: 5,
    description: 'Mengikuti kegiatan keagamaan dan pembiasaan pagi dengan tertib dan khidmat.'
  },
  {
    code: 'POS-02',
    title: 'Jujur Mengembalikan Barang Temuan',
    type: 'positive',
    dimension: 'Beriman & Berakhlak Mulia',
    pointsDelta: 15,
    description: 'Menunjukkan integritas dengan menyerahkan barang temuan ke guru piket atau ruang BK.'
  },
  {
    code: 'POS-03',
    title: 'Hadir Tepat Waktu Penuh Selama 1 Bulan',
    type: 'positive',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: 15,
    description: 'Rekam absensi digital menunjukkan nol keterlambatan selama satu bulan berjalan.'
  },
  {
    code: 'POS-04',
    title: 'Piket Kebersihan & Adiwiyata Kelas Aktif',
    type: 'positive',
    dimension: 'Bergotong Royong',
    pointsDelta: 5,
    description: 'Menjaga kebersihan ruang kelas, taman sekolah, dan pemilahan sampah terpadu.'
  },
  {
    code: 'POS-05',
    title: 'Membantu Teman & Mediasi Konflik Sebaya',
    type: 'positive',
    dimension: 'Berkebinekaan Global',
    pointsDelta: 10,
    description: 'Berperan aktif membantu rekan sekelas dalam pembelajaran maupun menjaga kerukunan.'
  },
  {
    code: 'POS-06',
    title: 'Prestasi Akademik / Olimpiade Tingkat Kabupaten+',
    type: 'positive',
    dimension: 'Bernalar Kritis',
    pointsDelta: 25,
    description: 'Meraih penghargaan atau finalis OSN, literasi sains, atau debat pelajar.'
  },
  {
    code: 'POS-07',
    title: 'Kontribusi Karya Kreatif, Seni, atau Ekstrakurikuler',
    type: 'positive',
    dimension: 'Kreatif',
    pointsDelta: 12,
    description: 'Menghasilkan karya mading, proyek P5, atau mewakili sekolah dalam pentas seni.'
  },
  {
    code: 'POS-08',
    title: 'Pengurus OSIS / MPK / Petugas Upacara Disiplin',
    type: 'positive',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: 10,
    description: 'Menjalankan tugas kepemimpinan siswa dan petugas upacara bendera dengan baik.'
  },

  // Catatan Kedisiplinan / Pelanggaran (-)
  {
    code: 'NEG-01',
    title: 'Terlambat Hadir di Sekolah (> 10 Menit)',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: -5,
    description: 'Tiba melewati bel masuk sekolah tanpa surat izin resmi orang tua atau guru.'
  },
  {
    code: 'NEG-02',
    title: 'Atribut Seragam / Kerapian Tidak Lengkap',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: -5,
    description: 'Tidak mengenakan dasi, topi upacara, sabuk sekolah, atau sepatu sesuai ketentuan.'
  },
  {
    code: 'NEG-03',
    title: 'Menggunakan Gawai Saat KBM Tanpa Izin Guru',
    type: 'negative',
    dimension: 'Bernalar Kritis',
    pointsDelta: -10,
    description: 'Mengoperasikan ponsel untuk aktivitas non-pembelajaran selama jam pelajaran.'
  },
  {
    code: 'NEG-04',
    title: 'Membuang Sampah Sembarangan / Tidak Piket',
    type: 'negative',
    dimension: 'Bergotong Royong',
    pointsDelta: -5,
    description: 'Mengabaikan kebersihan lingkungan kelas atau membuang sampah di luar tempatnya.'
  },
  {
    code: 'NEG-05',
    title: 'Tidak Masuk Tanpa Keterangan (Alpa)',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: -10,
    description: 'Tidak hadir dalam kegiatan belajar mengajar tanpa pemberitahuan wali murid.'
  },
  {
    code: 'NEG-06',
    title: 'Berperilaku Tidak Sopan kepada Guru atau Teman',
    type: 'negative',
    dimension: 'Beriman & Berakhlak Mulia',
    pointsDelta: -15,
    description: 'Mengucapkan kata tidak pantas atau bersikap tidak menghormati warga sekolah.'
  },
  {
    code: 'NEG-07',
    title: 'Meninggalkan Jam Pelajaran Tanpa Izin',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    pointsDelta: -15,
    description: 'Keluar dari lingkungan kelas atau sekolah sebelum jam pulang tanpa izin guru piket.'
  },
  {
    code: 'NEG-08',
    title: 'Tindakan Perundungan (Bullying) / Merusak Fasilitas',
    type: 'negative',
    dimension: 'Berkebinekaan Global',
    pointsDelta: -25,
    description: 'Tindakan intimidasi verbal/fisik terhadap siswa lain atau perusakan sarana sekolah.'
  }
];

export function computeCharacterStatus(totalPoints: number): CharacterStatus {
  if (totalPoints >= 120) return 'Teladan';
  if (totalPoints >= 95) return 'Baik';
  if (totalPoints >= 80) return 'Perlu Perhatian';
  return 'Pembinaan BK';
}

export const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: 'stu-24001',
    nis: '24001',
    name: 'Aisyah Putri Ramadhani',
    className: '8A',
    gender: 'P',
    basePoints: 100,
    positivePoints: 40,
    negativePoints: 0,
    totalPoints: 140,
    status: 'Teladan',
    attendanceRate: 100,
    studentEmail: 'aisyah.24001@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24002',
    nis: '24002',
    name: 'Bagus Pratama Wijaya',
    className: '8A',
    gender: 'L',
    basePoints: 100,
    positivePoints: 15,
    negativePoints: 10,
    totalPoints: 105,
    status: 'Baik',
    attendanceRate: 96,
    studentEmail: 'bagus.24002@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24003',
    nis: '24003',
    name: 'Citra Ayu Lestari',
    className: '8B',
    gender: 'P',
    basePoints: 100,
    positivePoints: 32,
    negativePoints: 5,
    totalPoints: 127,
    status: 'Teladan',
    attendanceRate: 98,
    studentEmail: 'citra.24003@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24004',
    nis: '24004',
    name: 'Dimas Aditya Saputra',
    className: '8B',
    gender: 'L',
    basePoints: 100,
    positivePoints: 5,
    negativePoints: 20,
    totalPoints: 85,
    status: 'Perlu Perhatian',
    attendanceRate: 88,
    studentEmail: 'dimas.24004@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24005',
    nis: '24005',
    name: 'Eka Nabila Sari',
    className: '7A',
    gender: 'P',
    basePoints: 100,
    positivePoints: 22,
    negativePoints: 0,
    totalPoints: 122,
    status: 'Teladan',
    attendanceRate: 99,
    studentEmail: 'eka.24005@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24006',
    nis: '24006',
    name: 'Fajar Maulana Hakim',
    className: '7B',
    gender: 'L',
    basePoints: 100,
    positivePoints: 10,
    negativePoints: 35,
    totalPoints: 75,
    status: 'Pembinaan BK',
    attendanceRate: 82,
    studentEmail: 'fajar.24006@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24007',
    nis: '24007',
    name: 'Gita Cahya Ningrum',
    className: '9A',
    gender: 'P',
    basePoints: 100,
    positivePoints: 27,
    negativePoints: 5,
    totalPoints: 122,
    status: 'Teladan',
    attendanceRate: 97,
    studentEmail: 'gita.24007@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24008',
    nis: '24008',
    name: 'Hendra Kurniawan',
    className: '9B',
    gender: 'L',
    basePoints: 100,
    positivePoints: 15,
    negativePoints: 15,
    totalPoints: 100,
    status: 'Baik',
    attendanceRate: 94,
    studentEmail: 'hendra.24008@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24009',
    nis: '24009',
    name: 'Intan Permata Dewi',
    className: '7A',
    gender: 'P',
    basePoints: 100,
    positivePoints: 18,
    negativePoints: 0,
    totalPoints: 118,
    status: 'Baik',
    attendanceRate: 99,
    studentEmail: 'intan.24009@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  },
  {
    id: 'stu-24010',
    nis: '24010',
    name: 'Rizky Ramadhan Putra',
    className: '9A',
    gender: 'L',
    basePoints: 100,
    positivePoints: 5,
    negativePoints: 25,
    totalPoints: 80,
    status: 'Perlu Perhatian',
    attendanceRate: 86,
    studentEmail: 'rizky.24010@smpn4jbr.belajar.id',
    createdByUid: 'demo-teacher'
  }
];

export const INITIAL_BEHAVIOR_LOGS: BehaviorLog[] = [
  {
    id: 'log-1001',
    studentId: 'stu-24001',
    studentName: 'Aisyah Putri Ramadhani',
    className: '8A',
    studentEmail: 'aisyah.24001@smpn4jbr.belajar.id',
    type: 'positive',
    dimension: 'Bernalar Kritis',
    indicatorCode: 'POS-06',
    indicatorTitle: 'Prestasi Akademik / Olimpiade Tingkat Kabupaten+',
    pointsDelta: 25,
    description: 'Meraih Juara 2 OSN Bidang IPA tingkat Kabupaten Jember dan membimbing kelompok belajar kelas.',
    location: 'Dinas Pendidikan Jember',
    recordedDate: '2026-12-01',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Lamidi, S.Pd.',
    recordedByEmail: 'lamidi71@guru.smp.belajar.id',
    status: 'Diverifikasi'
  },
  {
    id: 'log-1002',
    studentId: 'stu-24001',
    studentName: 'Aisyah Putri Ramadhani',
    className: '8A',
    studentEmail: 'aisyah.24001@smpn4jbr.belajar.id',
    type: 'positive',
    dimension: 'Mandiri & Disiplin',
    indicatorCode: 'POS-03',
    indicatorTitle: 'Hadir Tepat Waktu Penuh Selama 1 Bulan',
    pointsDelta: 15,
    description: 'Kehadiran penuh bulan November tercatat pada sistem absensi digital sekolah.',
    location: 'Gerbang Utama SMPN 4',
    recordedDate: '2026-11-30',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Siti Aminah, S.Pd.',
    recordedByEmail: 'aminah@guru.smp.belajar.id',
    status: 'Diverifikasi'
  },
  {
    id: 'log-1003',
    studentId: 'stu-24006',
    studentName: 'Fajar Maulana Hakim',
    className: '7B',
    studentEmail: 'fajar.24006@smpn4jbr.belajar.id',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    indicatorCode: 'NEG-07',
    indicatorTitle: 'Meninggalkan Jam Pelajaran Tanpa Izin',
    pointsDelta: -15,
    description: 'Tidak berada di ruang kelas saat jam pelajaran ke-5 berlangsung tanpa izin guru pengajar.',
    location: 'Kantin Belakang',
    recordedDate: '2026-12-01',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Budi Santoso, S.Pd.',
    recordedByEmail: 'budi@guru.smp.belajar.id',
    status: 'Ditindaklanjuti'
  },
  {
    id: 'log-1004',
    studentId: 'stu-24006',
    studentName: 'Fajar Maulana Hakim',
    className: '7B',
    studentEmail: 'fajar.24006@smpn4jbr.belajar.id',
    type: 'negative',
    dimension: 'Bernalar Kritis',
    indicatorCode: 'NEG-03',
    indicatorTitle: 'Menggunakan Gawai Saat KBM Tanpa Izin Guru',
    pointsDelta: -10,
    description: 'Bermain gim saat diskusi kelompok berlangsung; gawai diamankan sementara di ruang BK.',
    location: 'Ruang Kelas 7B',
    recordedDate: '2026-11-28',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Ratna Dewi, S.Pd.',
    recordedByEmail: 'ratna@guru.smp.belajar.id',
    status: 'Ditindaklanjuti'
  },
  {
    id: 'log-1005',
    studentId: 'stu-24003',
    studentName: 'Citra Ayu Lestari',
    className: '8B',
    studentEmail: 'citra.24003@smpn4jbr.belajar.id',
    type: 'positive',
    dimension: 'Beriman & Berakhlak Mulia',
    indicatorCode: 'POS-02',
    indicatorTitle: 'Jujur Mengembalikan Barang Temuan',
    pointsDelta: 15,
    description: 'Menemukan dompet siswa di area perpustakaan dan langsung menyerahkannya ke petugas piket.',
    location: 'Perpustakaan Sekolah',
    recordedDate: '2026-11-29',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Lamidi, S.Pd.',
    recordedByEmail: 'lamidi71@guru.smp.belajar.id',
    status: 'Diverifikasi'
  },
  {
    id: 'log-1006',
    studentId: 'stu-24004',
    studentName: 'Dimas Aditya Saputra',
    className: '8B',
    studentEmail: 'dimas.24004@smpn4jbr.belajar.id',
    type: 'negative',
    dimension: 'Mandiri & Disiplin',
    indicatorCode: 'NEG-01',
    indicatorTitle: 'Terlambat Hadir di Sekolah (> 10 Menit)',
    pointsDelta: -5,
    description: 'Hadir pukul 07.18 WIB melewati batas bel masuk pagi tanpa surat keterangan.',
    location: 'Gerbang Utama SMPN 4',
    recordedDate: '2026-12-02',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Tim Ketertiban Pagi',
    recordedByEmail: 'piket@guru.smp.belajar.id',
    status: 'Tercatat'
  },
  {
    id: 'log-1007',
    studentId: 'stu-24007',
    studentName: 'Gita Cahya Ningrum',
    className: '9A',
    studentEmail: 'gita.24007@smpn4jbr.belajar.id',
    type: 'positive',
    dimension: 'Kreatif',
    indicatorCode: 'POS-07',
    indicatorTitle: 'Kontribusi Karya Kreatif, Seni, atau Ekstrakurikuler',
    pointsDelta: 12,
    description: 'Memimpin tim mading digital peringatan Hari Sumpah Pemuda dan Hari Guru Nasional.',
    location: 'Aula SMPN 4 Jember',
    recordedDate: '2026-11-26',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Lamidi, S.Pd.',
    recordedByEmail: 'lamidi71@guru.smp.belajar.id',
    status: 'Diverifikasi'
  },
  {
    id: 'log-1008',
    studentId: 'stu-24010',
    studentName: 'Rizky Ramadhan Putra',
    className: '9A',
    studentEmail: 'rizky.24010@smpn4jbr.belajar.id',
    type: 'negative',
    dimension: 'Beriman & Berakhlak Mulia',
    indicatorCode: 'NEG-06',
    indicatorTitle: 'Berperilaku Tidak Sopan kepada Guru atau Teman',
    pointsDelta: -15,
    description: 'Mengucapkan kata kasar saat berselisih di lapangan olahraga; sudah diberi teguran lisan.',
    location: 'Lapangan Basket',
    recordedDate: '2026-11-30',
    recordedByUid: 'demo-teacher',
    recordedByName: 'Agus Setiawan, S.Pd.',
    recordedByEmail: 'agus@guru.smp.belajar.id',
    status: 'Ditindaklanjuti'
  }
];

export const INITIAL_COUNSELING_SESSIONS: CounselingSession[] = [
  {
    id: 'bk-201',
    studentId: 'stu-24006',
    studentName: 'Fajar Maulana Hakim',
    className: '7B',
    studentEmail: 'fajar.24006@smpn4jbr.belajar.id',
    topic: 'Pembinaan Disiplin Kehadiran & Pengelolaan Gawai',
    actionPlan: 'Pertemuan tiga pihak bersama wali kelas dan orang tua, penandatanganan komitmen kehadiran tepat waktu selama 14 hari.',
    scheduledDate: '2026-12-03',
    status: 'Berjalan',
    outcomeNotes: 'Siswa bersedia menitipkan gawai di loker wali kelas sebelum jam pertama dimulai.',
    counselorUid: 'demo-teacher',
    counselorName: 'Dra. Endang Sulistyowati (BK)'
  },
  {
    id: 'bk-202',
    studentId: 'stu-24010',
    studentName: 'Rizky Ramadhan Putra',
    className: '9A',
    studentEmail: 'rizky.24010@smpn4jbr.belajar.id',
    topic: 'Konseling Regulasi Emosi & Komunikasi Sebaya',
    actionPlan: 'Sesi refleksi empati individu dan tugas kontribusi positif sebagai koordinator peralatan olahraga kelas 9A.',
    scheduledDate: '2026-12-04',
    status: 'Terjadwal',
    outcomeNotes: '',
    counselorUid: 'demo-teacher',
    counselorName: 'Dra. Endang Sulistyowati (BK)'
  },
  {
    id: 'bk-203',
    studentId: 'stu-24004',
    studentName: 'Dimas Aditya Saputra',
    className: '8B',
    studentEmail: 'dimas.24004@smpn4jbr.belajar.id',
    topic: 'Evaluasi Ketepatan Waktu Hadir Pagi',
    actionPlan: 'Pemantauan absensi pagi oleh wali kelas 8B selama 2 minggu serta komunikasi jadwal berangkat bersama orang tua.',
    scheduledDate: '2026-11-27',
    status: 'Selesai',
    outcomeNotes: 'Siswa mulai hadir sebelum pukul 06.55 WIB selama 4 hari berturut-turut.',
    counselorUid: 'demo-teacher',
    counselorName: 'Lamidi, S.Pd.'
  }
];

export const INITIAL_REFLECTIONS: StudentReflection[] = [
  {
    id: 'ref-301',
    studentId: 'stu-24001',
    studentName: 'Aisyah Putri Ramadhani',
    studentEmail: 'aisyah.24001@smpn4jbr.belajar.id',
    ownerUid: 'demo-student',
    reflectionText: 'Saya bersyukur bisa membantu teman-teman persiapan lomba dan mempertahankan kehadiran penuh bulan ini.',
    commitmentGoal: 'Membantu dua teman sekelas yang kesulitan memahami materi IPA menjelang ujian akhir semester.',
    createdAtIso: '2026-12-01'
  },
  {
    id: 'ref-302',
    studentId: 'stu-24006',
    studentName: 'Fajar Maulana Hakim',
    studentEmail: 'fajar.24006@smpn4jbr.belajar.id',
    ownerUid: 'demo-student',
    reflectionText: 'Saya menyadari penggunaan gawai di kelas mengganggu konsentrasi belajar saya dan teman di sekitar.',
    commitmentGoal: 'Menitipkan gawai di loker kelas sebelum bel masuk dan tidak meninggalkan kelas tanpa izin guru.',
    createdAtIso: '2026-12-01'
  }
];
