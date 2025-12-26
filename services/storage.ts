
import { AppState, Student, AcademicRecord, Teacher } from '../types';

const STORAGE_KEY = 'ishraq_edu_v1';

export const storage = {
  save: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
  
  load: (): AppState => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return { students: {}, records: [], teachers: [] };
    try {
      const parsed = JSON.parse(data);
      return {
        students: parsed.students || {},
        records: parsed.records || [],
        teachers: parsed.teachers || []
      };
    } catch (e) {
      console.error('Storage parse error', e);
      return { students: {}, records: [], teachers: [] };
    }
  },

  clear: () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  },

  mergeData: (newData: Partial<AppState>) => {
    const current = storage.load();
    
    const mergedStudents = { ...current.students, ...(newData.students || {}) };
    
    const recordMap = new Map<string, AcademicRecord>();
    current.records.forEach(r => recordMap.set(`${r.studentId}-${r.period}-${r.academicYear}`, r));
    
    (newData.records || []).forEach(nr => {
      const key = `${nr.studentId}-${nr.period}-${nr.academicYear}`;
      const existing = recordMap.get(key);
      if (!existing || new Date(nr.updatedAt) > new Date(existing.updatedAt)) {
        recordMap.set(key, nr);
      }
    });

    const newState: AppState = {
      students: mergedStudents,
      records: Array.from(recordMap.values()),
      teachers: newData.teachers || current.teachers
    };
    
    storage.save(newState);
    return newState;
  }
};
