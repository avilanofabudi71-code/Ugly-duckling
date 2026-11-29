export type ChapterId = 1 | 2 | 3 | 4 | 5;

export type InteractTarget = 'nest' | 'farm' | 'shelter' | 'reflect' | 'oldSwan' | null;

export type LearningTabKey = 'moral' | 'sains' | 'narasi';

export interface ChapterInfo {
  id: ChapterId;
  title: string;
  shortTitle: string;
  icon: string;
  theme: string;
  desc: string;
}

export interface KnowledgeStarItem {
  title: string;
  text: string;
  lesson: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface LearningCardItem {
  icon: string;
  title: string;
  text: string;
}

export interface StoryModalAction {
  label: string;
  variant?: 'amber' | 'emerald' | 'sky' | 'pink' | 'purple';
  onClick: () => void;
}

export interface StoryModalData {
  icon: string;
  tag: string;
  title: string;
  body: string;
  lesson?: string;
  actions: StoryModalAction[];
}

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'Penetasan di Tepi Kolam',
    shortTitle: 'Kolam Musim Semi',
    icon: '🥚',
    theme: 'Menghargai Perbedaan',
    desc: 'Tetaskan telur di sarang tepi kolam dan kumpulkan 3 Bintang Pengetahuan.'
  },
  {
    id: 2,
    title: 'Ujian di Peternakan',
    shortTitle: 'Peternakan',
    icon: '🌾',
    theme: 'Anti-Perundungan & Empati',
    desc: 'Hadapi ejekan hewan peternakan dengan pilihan dialog penuh empati.'
  },
  {
    id: 3,
    title: 'Bertahan di Musim Dingin',
    shortTitle: 'Musim Dingin',
    icon: '❄️',
    theme: 'Ketangguhan (Resilience)',
    desc: 'Kumpulkan 3 ranting & beri hangat di salju, lalu capai pondok hangat.'
  },
  {
    id: 4,
    title: 'Keajaiban Musim Semi',
    shortTitle: 'Danau Transformasi',
    icon: '🦢',
    theme: 'Percaya Diri & Jati Diri',
    desc: 'Berenang ke cermin air danau dan saksikan transformasi menjadi Angsa Putih!'
  },
  {
    id: 5,
    title: 'Kuis & Refleksi Pembelajaran',
    shortTitle: 'Kuis & Lencana',
    icon: '🏆',
    theme: 'Evaluasi & Lencana',
    desc: 'Jawab 5 kuis interaktif dan raih lencana penyelesaian yang bisa diunduh.'
  }
];

export const KNOWLEDGE_STARS_DATA: KnowledgeStarItem[] = [
  {
    title: 'Bintang Pengetahuan 1: Unik Itu Indah',
    text: 'Di alam, setiap makhluk hidup tumbuh dengan kecepatan dan bentuk berbeda. Anak angsa lahir berbulu abu-abu agar tersamar dari pemangsa di tepi danau.',
    lesson: 'Perbedaan fisik bukanlah kekurangan, melainkan keunikan yang patut dihargai.'
  },
  {
    title: 'Bintang Pengetahuan 2: Kemampuan Berenang Alami',
    text: 'Meski bulunya berbeda dari saudara bebek kuning, Si Itik Kelabu sangat pandai berenang karena memiliki kaki berselaput dan bulu tahan air.',
    lesson: 'Setiap anak memiliki bakat dan kelebihan masing-masing yang bisa dibanggakan.'
  },
  {
    title: 'Bintang Pengetahuan 3: Kasih Sayang Keluarga',
    text: 'Ibu Bebek tetap menjaga semua anaknya dengan penuh kasih. Lingkungan yang suportif membantu kita tumbuh percaya diri.',
    lesson: 'Saling menyayangi tanpa membeda-bedakan menciptakan suasana harmonis.'
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'Mengapa Si Itik Kelabu diejek oleh hewan-hewan di peternakan pada Bab 2?',
    options: [
      'Karena ia tidak bisa berenang di kolam',
      'Karena ukuran dan warna bulunya berbeda dari anak bebek lainnya',
      'Karena ia tidak mau berbagi makanan',
      'Karena ia suka tidur sepanjang hari'
    ],
    correct: 1,
    explain: 'Benar! Hewan-hewan peternakan mengejek hanya karena penampilan Si Itik berbeda, padahal perbedaan adalah hal yang wajar dan indah.'
  },
  {
    q: 'Sikap empati apa yang paling tepat jika melihat teman diejek karena berbeda?',
    options: [
      'Ikut menertawakan agar dianggap keren',
      'Membiarkannya saja dan pergi menjauh',
      'Membela dengan sopan, menghibur, dan mengajaknya berteman',
      'Membalas dengan ejekan yang lebih kasar'
    ],
    correct: 2,
    explain: 'Tepat sekali! Empati berarti peduli, mendukung teman yang sedih, dan menolak perundungan (bullying) dengan cara yang baik.'
  },
  {
    q: 'Nilai karakter apa yang ditunjukkan Si Itik saat bertahan melewati musim dingin yang berat?',
    options: [
      'Ketangguhan (pantang menyerah meski menghadapi kesulitan)',
      'Kesombongan terhadap hewan lain',
      'Rasa malas untuk mencari tempat hangat',
      'Keinginan untuk membalas dendam'
    ],
    correct: 0,
    explain: 'Hebat! Ketangguhan (resilience) membuat kita tetap berusaha dan bertahan hingga masa sulit berlalu.'
  },
  {
    q: 'Berdasarkan Fakta Alam, apa perbedaan utama antara angsa dan bebek?',
    options: [
      'Bebek berleher jauh lebih panjang daripada angsa',
      'Angsa tidak bisa berenang di air',
      'Angsa bertubuh lebih besar, berleher panjang melengkung, dan anak angsa berbulu kelabu',
      'Bebek dan angsa sama sekali tidak memiliki selaput kaki'
    ],
    correct: 2,
    explain: 'Cerdas! Anak angsa (cygnet) memang lahir dengan bulu abu-abu kecokelatan sebelum tumbuh menjadi angsa putih berleher panjang yang anggun.'
  },
  {
    q: 'Dalam struktur teks narasi (Narrative Text), bagian ketika Si Itik berubah menjadi Angsa Putih yang bahagia disebut...',
    options: [
      'Orientation (Pengenalan tokoh dan latar)',
      'Complication (Munculnya masalah)',
      'Resolution (Penyelesaian masalah)',
      'Judul Cerita'
    ],
    correct: 2,
    explain: 'Luar biasa! Resolution adalah bagian penyelesaian konflik dalam cerita narasi, ketika Si Itik menemukan jati dirinya.'
  }
];

export const LEARNING_CORNER: Record<LearningTabKey, LearningCardItem[]> = {
  moral: [
    {
      icon: '🌈',
      title: 'Menghargai Perbedaan',
      text: 'Setiap orang memiliki ciri fisik, sifat, dan bakat yang unik. Jangan menilai seseorang hanya dari penampilan luarnya saja.'
    },
    {
      icon: '🤝',
      title: 'Anti-Perundungan & Empati',
      text: 'Mengejek teman dapat melukai perasaannya. Gunakan kata-kata yang lembut, dengarkan teman yang sedih, dan jadilah pelindung bagi sesama.'
    },
    {
      icon: '💪',
      title: 'Ketangguhan (Resilience)',
      text: 'Seperti musim dingin yang pasti berganti musim semi, setiap kesulitan hidup akan berlalu jika kita tetap sabar dan terus berusaha.'
    },
    {
      icon: '✨',
      title: 'Percaya Diri & Jati Diri',
      text: 'Setiap anak memiliki waktu mekarnya sendiri. Kenali potensimu dan banggalah menjadi dirimu sendiri.'
    }
  ],
  sains: [
    {
      icon: '🦢',
      title: 'Anak Angsa Berbulu Kelabu (Cygnet)',
      text: 'Secara ilmiah, anak angsa putih memang menetas dengan bulu abu-abu! Warna ini berfungsi sebagai kamuflase alami dari predator sebelum berganti menjadi bulu putih saat dewasa.'
    },
    {
      icon: '📏',
      title: 'Perbandingan Bebek vs Angsa',
      text: 'Bebek berukuran lebih kecil (sekitar 40-60 cm) berleher pendek dan bersuara "kwek-kwek". Angsa berukuran jauh lebih besar (hingga 150 cm) dengan leher melengkung anggun seperti huruf S.'
    },
    {
      icon: '💧',
      title: 'Rahasia Bulu Anti-Air',
      text: 'Baik bebek maupun angsa memiliki kelenjar minyak khusus (uropygial gland) di dekat ekor yang melapisi bulu agar tetap kering dan mengapung di air.'
    }
  ],
  narasi: [
    {
      icon: '📖',
      title: '1. Orientation (Pengenalan)',
      text: 'Memperkenalkan tokoh (Ibu Bebek, anak bebek kuning, Si Itik Kelabu) dan latar tempat (kolam di musim semi).'
    },
    {
      icon: '⚡',
      title: '2. Complication (Konflik)',
      text: 'Si Itik diejek karena berbeda di peternakan lalu pergi mengembara dan berjuang menghadapi musim dingin yang membeku.'
    },
    {
      icon: '🌟',
      title: '3. Resolution (Penyelesaian)',
      text: 'Musim semi tiba, Si Itik melihat bayangannya di danau dan menyadari dirinya telah tumbuh menjadi Angsa Putih yang anggun dan diterima kawanan angsa.'
    },
    {
      icon: '💡',
      title: '4. Coda / Pesan Moral',
      text: 'Dalam bahasa Inggris (Past Tense), cerita narasi menggunakan kata kerja bentuk lampau (swam, felt, grew) untuk menceritakan kisah yang memberi pelajaran hidup.'
    }
  ]
};
