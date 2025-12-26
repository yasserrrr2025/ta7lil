
import { AcademicRecord, StudentAnalytics, RiskLevel, Trend } from '../types';

export const analyzeStudent = (records: AcademicRecord[], studentId: string): StudentAnalytics => {
  const studentRecords = records.filter(r => r.studentId === studentId).sort((a, b) => a.period.localeCompare(b.period));
  
  if (studentRecords.length === 0) return { riskLevel: 'منخفض', riskReasons: [], averageScore: 0, generalGrade: 'غير متوفر', weakSubjects: [] };

  const latest = studentRecords[studentRecords.length - 1];
  const avg = latest.subjects.reduce((sum, s) => sum + s.total, 0) / (latest.subjects.length || 1);
  const weak = latest.subjects.filter(s => s.total < 50 || s.gradeLabel === 'ضعيف').map(s => s.name);
  
  let generalGrade = 'ضعيف';
  if (avg >= 90) generalGrade = 'ممتاز';
  else if (avg >= 80) generalGrade = 'جيد جداً';
  else if (avg >= 70) generalGrade = 'جيد';
  else if (avg >= 50) generalGrade = 'مقبول';

  const riskReasons: string[] = [];
  if (avg < 60) riskReasons.push('انخفاض المعدل العام عن 60%');
  if (weak.length >= 2) riskReasons.push(`تعثر في أكثر من مادة (${weak.length})`);
  
  let riskLevel: RiskLevel = 'منخفض';
  if (riskReasons.length >= 2 || avg < 50) riskLevel = 'مرتفع';
  else if (riskReasons.length === 1 || avg < 75) riskLevel = 'متوسط';

  let trend: Trend = 'ثابت';
  if (studentRecords.length >= 2) {
    const p1 = studentRecords.find(r => r.period === 'P1');
    const p2 = studentRecords.find(r => r.period === 'P2');
    if (p1 && p2) {
      const avg1 = p1.subjects.reduce((sum, s) => sum + s.total, 0) / (p1.subjects.length || 1);
      const avg2 = p2.subjects.reduce((sum, s) => sum + s.total, 0) / (p2.subjects.length || 1);
      if (avg2 - avg1 > 2) trend = 'تحسن';
      else if (avg1 - avg2 > 2) trend = 'تراجع';
    }
  }

  return {
    riskLevel,
    riskReasons,
    improvementTrend: trend,
    averageScore: avg,
    generalGrade,
    weakSubjects: weak
  };
};

export interface SubjectIntelligenceData {
  name: string;
  avg: number;
  standardDeviation: number; // الانحراف المعياري
  difficultyScore: number; // مؤشر الصعوبة (0-100)
  failureRate: number;
  excellenceRate: number;
  count: number;
  students: {
    excellent: { id: string, name: string, score: number }[];
    weak: { id: string, name: string, score: number }[];
    all: { id: string, name: string, score: number }[];
  };
  distribution: {
    'ممتاز': number;
    'جيد جداً': number;
    'جيد': number;
    'مقبول': number;
    'ضعيف': number;
  };
}

export const getSubjectStats = (records: AcademicRecord[], studentMap: Record<string, {name: string}>): SubjectIntelligenceData[] => {
  const stats: Record<string, { 
    scores: number[],
    count: number, 
    excellentList: any[],
    weakList: any[],
    allList: any[],
    dist: any 
  }> = {};
  
  records.forEach(r => {
    r.subjects.forEach(s => {
      const name = s.normalizedName || s.name;
      if (!stats[name]) {
        stats[name] = { 
          scores: [],
          count: 0, 
          excellentList: [],
          weakList: [],
          allList: [],
          dist: { 'ممتاز': 0, 'جيد جداً': 0, 'جيد': 0, 'مقبول': 0, 'ضعيف': 0 }
        };
      }
      const studentName = studentMap[r.studentId]?.name || "طالب غير معروف";
      const studentData = { id: r.studentId, name: studentName, score: s.total };
      
      stats[name].scores.push(s.total);
      stats[name].count += 1;
      stats[name].allList.push(studentData);
      
      const label = s.gradeLabel.includes('جيد جدا') ? 'جيد جداً' : s.gradeLabel;
      if (stats[name].dist[label] !== undefined) {
        stats[name].dist[label] += 1;
      }

      if (s.total < 50 || s.gradeLabel === 'ضعيف') stats[name].weakList.push(studentData);
      if (s.total >= 90 || s.gradeLabel === 'ممتاز') stats[name].excellentList.push(studentData);
    });
  });

  return Object.entries(stats).map(([name, data]) => {
    const avg = data.scores.reduce((a, b) => a + b, 0) / data.count;
    
    // حساب الانحراف المعياري
    const variance = data.scores.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / data.count;
    const stdDev = Math.sqrt(variance);
    
    // مؤشر الصعوبة: كلما قل المتوسط وزاد الانحراف زادت الصعوبة
    const diffScore = Math.min(100, Math.max(0, (100 - avg) + (stdDev / 2)));

    return {
      name,
      avg,
      standardDeviation: stdDev,
      difficultyScore: diffScore,
      failureRate: (data.weakList.length / data.count) * 100,
      excellenceRate: (data.excellentList.length / data.count) * 100,
      count: data.count,
      students: {
        excellent: data.excellentList.sort((a,b) => b.score - a.score),
        weak: data.weakList.sort((a,b) => a.score - b.score),
        all: data.allList
      },
      distribution: data.dist
    };
  }).sort((a, b) => b.avg - a.avg);
};
