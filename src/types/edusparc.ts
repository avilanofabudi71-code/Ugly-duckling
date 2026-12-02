export type UserRoleView = 'guru' | 'wali_kelas' | 'bk' | 'siswa' | 'admin';

export type DashboardTab =
  | 'overview'
  | 'record'
  | 'students'
  | 'counseling'
  | 'catalog'
  | 'student_portal';

export type CharacterStatus =
  | 'Teladan'
  | 'Baik'
  | 'Perlu Perhatian'
  | 'Pembinaan BK';

export type BehaviorType = 'positive' | 'negative';

export type BehaviorStatus = 'Tercatat' | 'Diverifikasi' | 'Ditindaklanjuti';

export type CounselingStatus = 'Terjadwal' | 'Berjalan' | 'Selesai';

export type PancasilaDimension =
  | 'Beriman & Berakhlak Mulia'
  | 'Mandiri & Disiplin'
  | 'Bergotong Royong'
  | 'Berkebinekaan Global'
  | 'Bernalar Kritis'
  | 'Kreatif';

export interface BehaviorIndicator {
  code: string;
  title: string;
  type: BehaviorType;
  dimension: PancasilaDimension;
  pointsDelta: number;
  description: string;
}

export interface StudentProfile {
  id: string;
  nis: string;
  name: string;
  className: string;
  gender: 'L' | 'P';
  basePoints: number;
  positivePoints: number;
  negativePoints: number;
  totalPoints: number;
  status: CharacterStatus;
  attendanceRate: number;
  studentEmail: string;
  createdByUid: string;
  updatedAtIso?: string;
}

export interface BehaviorLog {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  studentEmail: string;
  type: BehaviorType;
  dimension: string;
  indicatorCode: string;
  indicatorTitle: string;
  pointsDelta: number;
  description: string;
  location: string;
  recordedDate: string;
  recordedByUid: string;
  recordedByName: string;
  recordedByEmail: string;
  status: BehaviorStatus;
}

export interface CounselingSession {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  studentEmail: string;
  topic: string;
  actionPlan: string;
  scheduledDate: string;
  status: CounselingStatus;
  outcomeNotes: string;
  counselorUid: string;
  counselorName: string;
}

export interface StudentReflection {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  ownerUid: string;
  reflectionText: string;
  commitmentGoal: string;
  createdAtIso: string;
}
