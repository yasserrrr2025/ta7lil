
import { Student, AcademicRecord, Subject } from '../types';
import { GRADE_NORMALIZER, SUBJECT_MAP } from '../constants';

/**
 * دالة توحيد مسمى الصف الدراسي
 */
const normalizeGrade = (raw: string): string => {
  let normalized = raw;
  Object.entries(GRADE_NORMALIZER).forEach(([key, val]) => {
    if (raw.includes(key)) {
      normalized = normalized.replace(new RegExp(key, 'g'), val);
    }
  });
  // تنظيف المسافات الزائدة والكلمات المكررة
  return normalized.replace(/\s+/g, ' ').trim();
};

/**
 * دالة توحيد مسمى المادة الدراسية
 */
const normalizeSubjectName = (raw: string): string => {
  let name = raw.trim();
  Object.entries(SUBJECT_MAP).forEach(([key, val]) => {
    if (name.toLowerCase().includes(key.toLowerCase())) {
      name = val;
    }
  });
  return name;
};

export const parseCertificateText = (text: string, fileName: string): { student: Student, record: AcademicRecord }[] => {
  const results: { student: Student, record: AcademicRecord }[] = [];
  
  if (!text || text.trim().length < 10) return [];

  const cleanText = text.replace(/ï¿½/g, '').replace(/\uFFFD/g, '');

  const studentBlocks = cleanText.split(/(?=اسم الطالب|الاسم:|Student Name|Identity No|رقم الهوية|رقم السجل)/i)
                           .filter(block => block.trim().length > 30);

  studentBlocks.forEach(block => {
    const idMatch = block.match(/[12]\d{9}/); 
    if (!idMatch) return;

    const nationalId = idMatch[0];
    let studentName = '';
    const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 2);
    
    // استخراج الاسم بذكاء
    for (let i = 0; i < lines.length; i++) {
      if (/اسم الطالب|الاسم|Student Name/i.test(lines[i])) {
        let potentialName = lines[i].split(/[:\-]/).pop()?.trim();
        if ((!potentialName || potentialName.length < 5) && lines[i+1]) {
          potentialName = lines[i+1];
        }
        
        const arabicMatch = potentialName?.match(/[\u0600-\u06FF\s]{5,}/);
        if (arabicMatch) {
          studentName = arabicMatch[0].trim();
        } else {
          studentName = potentialName?.replace(/[0-9:.\-\/ID]/g, '').trim() || '';
        }
        
        if (studentName.length > 5) break;
      }
    }

    if (!studentName || studentName.length < 3) {
      const arabicLines = lines.filter(l => /[\u0600-\u06FF]/.test(l) && !/[a-zA-Z]/.test(l) && !/\d{5,}/.test(l));
      studentName = arabicLines[0] || 'طالب غير محدد';
    }

    const subjects: Subject[] = [];
    const keywords = Object.keys(SUBJECT_MAP);

    lines.forEach(line => {
      keywords.forEach(key => {
        if (line.includes(key)) {
          const scores = line.match(/\b\d{1,3}\b/g);
          if (scores && scores.length > 0) {
            const total = parseInt(scores[scores.length - 1]);
            if (total >= 0 && total <= 100) {
              const name = normalizeSubjectName(key);
              subjects.push({
                name: name,
                normalizedName: name,
                total,
                gradeLabel: total >= 90 ? 'ممتاز' : total >= 80 ? 'جيد جداً' : total >= 70 ? 'جيد' : total >= 50 ? 'مقبول' : 'ضعيف'
              });
            }
          }
        }
      });
    });

    if (subjects.length > 0) {
      results.push({
        student: { nationalId, name: studentName },
        record: {
          id: crypto.randomUUID(),
          studentId: nationalId,
          gradeLevel: normalizeGrade("المرحلة الدراسية"),
          classSection: "1",
          period: cleanText.includes('الأولى') ? 'P1' : 'P2',
          academicYear: "1446",
          subjects: Array.from(new Map(subjects.map(s => [s.name, s])).values()),
          updatedAt: new Date().toISOString(),
          sourceFile: fileName
        }
      });
    }
  });

  return results;
};
