
export type GradeLevel = string;
export type ClassSection = string;
export type Period = 'P1' | 'P2';
export type RiskLevel = 'منخفض' | 'متوسط' | 'مرتفع';
export type Trend = 'تحسن' | 'ثابت' | 'تراجع';

export interface Subject {
  name: string;
  normalizedName: string;
  total: number;
  gradeLabel: string;
  shortTests?: number;
  evaluationTools?: number;
  endOfPeriodTests?: number;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  gradeLevel: GradeLevel;
  classSection: ClassSection;
  period: Period;
  academicYear: string;
  subjects: Subject[];
  sortByGrade?: number;
  sortByClass?: number;
  unexcusedAbsence?: number;
  unexcusedTardiness?: number;
  updatedAt: string;
  sourceFile: string;
}

export interface Student {
  nationalId: string;
  name: string;
  gender?: string;
  dob?: string;
  nationality?: string;
  passportNo?: string;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  gradeLevel: string;
  classSection: string;
}

export interface StudentAnalytics {
  riskLevel: RiskLevel;
  riskReasons: string[];
  improvementTrend?: Trend;
  averageScore: number;
  generalGrade: string; 
  weakSubjects: string[];
}

export interface AppState {
  students: Record<string, Student>;
  records: AcademicRecord[];
  teachers: Teacher[];
}
