
import React from 'react';
import { AppState, Teacher } from '../types';
import { analyzeStudent } from '../services/analytics';
import { 
  Printer, FileText, UserCheck, Search, FileWarning, Eye, ArrowRight, 
  Users, LayoutGrid, BarChart3, TrendingUp, Info, GraduationCap, ClipboardList,
  CheckSquare, Square
} from 'lucide-react';
import ImprovementPlanReport from '../components/reports/ImprovementPlanReport';
import NotificationReport from '../components/reports/NotificationReport';
import StudentProgressReport from '../components/reports/StudentProgressReport';
import ClassPerformanceReport from '../components/reports/ClassPerformanceReport';
import TeacherNoticeReport from '../components/reports/TeacherNoticeReport';

type ReportCategory = 'student' | 'class' | 'teacher' | 'school';

const ReportsPage: React.FC<{ data: AppState }> = ({ data }) => {
  const [category, setCategory] = React.useState<ReportCategory>('student');
  const [selectedId, setSelectedId] = React.useState<string>('');
  const [selectedClass, setSelectedClass] = React.useState<string>('');
  const [selectedTeacherIds, setSelectedTeacherIds] = React.useState<string[]>([]);
  const [reportType, setReportType] = React.useState<string>('notice');

  const hasTeachers = data.teachers && data.teachers.length > 0;

  // بيانات الطلاب
  const studentList = React.useMemo(() => {
    return Object.keys(data.students).map(id => {
      const student = data.students[id];
      const analytics = analyzeStudent(data.records, id);
      const studentRecords = data.records.filter(r => r.studentId === id).sort((a,b) => b.period.localeCompare(a.period));
      const latestRecord = studentRecords[0];
      
      return {
        id,
        name: student.name,
        analytics,
        latestRecord,
        allRecords: studentRecords
      };
    }).filter(s => s.latestRecord);
  }, [data.students, data.records]);

  // تصفية المعلمين الذين لديهم طلاب متعثرون فقط
  const eligibleTeachers = React.useMemo(() => {
    return data.teachers.map(teacher => {
      const underperforming = studentList.filter(s => {
        const isInClass = s.latestRecord.gradeLevel.includes(teacher.gradeLevel) && 
                           s.latestRecord.classSection === teacher.classSection;
        if (!isInClass) return false;

        const subjectGrade = s.latestRecord.subjects.find(sub => 
          sub.name === teacher.subject || sub.normalizedName === teacher.subject
        );
        return subjectGrade && subjectGrade.total < 60;
      });

      return {
        ...teacher,
        underperformingCount: underperforming.length,
        students: underperforming.map(s => ({
          id: s.id,
          name: s.name,
          score: s.latestRecord.subjects.find(sub => sub.name === teacher.subject || sub.normalizedName === teacher.subject)?.total || 0
        }))
      };
    }).filter(t => t.underperformingCount > 0);
  }, [data.teachers, studentList]);

  // بيانات الفصول
  const classSections = React.useMemo(() => {
    const sections = new Map<string, {grade: string, section: string, records: any[]}>();
    data.records.forEach(r => {
      const key = `${r.gradeLevel}-${r.classSection}`;
      if (!sections.has(key)) {
        sections.set(key, { grade: r.gradeLevel, section: r.classSection, records: [] });
      }
      sections.get(key)!.records.push(r);
    });
    return Array.from(sections.entries()).map(([key, val]) => ({ key, ...val }));
  }, [data.records]);

  const currentStudent = studentList.find(s => s.id === selectedId);
  const currentClassData = classSections.find(c => c.key === selectedClass);
  const selectedTeachersData = eligibleTeachers.filter(t => selectedTeacherIds.includes(t.id));

  const toggleTeacherSelection = (id: string) => {
    setSelectedTeacherIds(prev => 
      prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]
    );
  };

  const selectAllTeachers = () => {
    if (selectedTeacherIds.length === eligibleTeachers.length) {
      setSelectedTeacherIds([]);
    } else {
      setSelectedTeacherIds(eligibleTeachers.map(t => t.id));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col xl:flex-row gap-8 pb-20 -m-8 p-8" dir="rtl">
      
      {/* Sidebar: Controls */}
      <div className="xl:w-96 bg-white p-8 border-l border-slate-200 shadow-xl no-print h-[calc(100vh-64px)] sticky top-16 z-20 rounded-l-[3rem] flex flex-col overflow-y-auto custom-scrollbar">
        <h3 className="text-2xl font-black mb-10 flex items-center gap-4 text-slate-800">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
             <FileText size={24} />
          </div>
          مركز التقارير
        </h3>

        {/* Category Switcher */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 overflow-x-auto">
          <button 
            onClick={() => { setCategory('student'); setSelectedId(''); setReportType('notice'); }}
            className={`flex-1 min-w-[60px] py-3 rounded-xl text-[10px] font-black transition-all ${category === 'student' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}
          >طالب</button>
          <button 
            onClick={() => { setCategory('class'); setSelectedClass(''); setReportType('class-sheet'); }}
            className={`flex-1 min-w-[60px] py-3 rounded-xl text-[10px] font-black transition-all ${category === 'class' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}
          >فصل</button>
          {hasTeachers && (
            <button 
              onClick={() => { setCategory('teacher'); setSelectedTeacherIds([]); setReportType('teacher-notice'); }}
              className={`flex-1 min-w-[60px] py-3 rounded-xl text-[10px] font-black transition-all ${category === 'teacher' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}
            >معلم</button>
          )}
        </div>

        <div className="space-y-8 flex-1">
          {category === 'student' && (
            <>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">اختيار الطالب:</label>
                <select 
                  className="w-full pr-4 pl-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  <option value="">-- اختر طالباً --</option>
                  {studentList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">نوع التقرير:</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'notice', label: 'إشعار تدني مستوى', icon: FileWarning },
                    { id: 'plan', label: 'خطة تحسين أكاديمية', icon: UserCheck },
                    { id: 'progress', label: 'تقرير تقدم (P1-P2)', icon: TrendingUp }
                  ].map(t => (
                    <button 
                      key={t.id}
                      onClick={() => setReportType(t.id)}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all font-bold text-sm ${reportType === t.id ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-100 text-slate-400'}`}
                    >
                      <t.icon size={18} /> {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {category === 'class' && (
            <>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">اختيار الفصل الدراسي:</label>
                <select 
                  className="w-full pr-4 pl-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                >
                  <option value="">-- اختر فصلاً --</option>
                  {classSections.map(c => <option key={c.key} value={c.key}>{c.grade} - {c.section}</option>)}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">نوع التقرير الجماعي:</label>
                <button 
                  onClick={() => setReportType('class-sheet')}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all font-bold text-sm ${reportType === 'class-sheet' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-100 text-slate-400'}`}
                >
                  <LayoutGrid size={18} /> كشف درجات الفصل الرسمي
                </button>
              </div>
            </>
          )}

          {category === 'teacher' && (
            <>
              <div className="space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">اختيار المعلمين (المتعثرين):</label>
                  <button 
                    onClick={selectAllTeachers}
                    className="text-[10px] font-black text-emerald-600 hover:underline"
                  >
                    {selectedTeacherIds.length === eligibleTeachers.length ? 'إلغاء الكل' : 'تحديد الكل'}
                  </button>
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                  {eligibleTeachers.length > 0 ? eligibleTeachers.map(t => (
                    <button 
                      key={t.id}
                      onClick={() => toggleTeacherSelection(t.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-right ${selectedTeacherIds.includes(t.id) ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-50 bg-slate-50 text-slate-500'}`}
                    >
                      {selectedTeacherIds.includes(t.id) ? <CheckSquare size={16} className="text-emerald-600 shrink-0" /> : <Square size={16} className="text-slate-300 shrink-0" />}
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-black truncate">{t.name}</p>
                        <p className="text-[10px] font-bold opacity-60">{t.subject} - {t.underperformingCount} متعثر</p>
                      </div>
                    </button>
                  )) : (
                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                       <p className="text-xs font-bold text-emerald-700">لا يوجد معلمون لديهم طلاب متعثرون حالياً.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">التقارير المتاحة:</label>
                <button 
                  onClick={() => setReportType('teacher-notice')}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all font-bold text-sm ${reportType === 'teacher-notice' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-100 text-slate-400'}`}
                >
                  <ClipboardList size={18} /> إشعار متابعة متعثرين (دفعي)
                </button>
              </div>
            </>
          )}

          <div className="pt-6 border-t border-slate-100 mt-auto">
            <button 
              disabled={
                category === 'student' ? !selectedId : 
                category === 'class' ? !selectedClass : 
                category === 'teacher' ? selectedTeacherIds.length === 0 : true
              }
              onClick={handlePrint}
              className="w-full bg-slate-900 text-white py-5 rounded-[1.5rem] font-black flex items-center justify-center gap-4 shadow-2xl hover:bg-slate-800 disabled:opacity-20 disabled:cursor-not-allowed transition-all active:scale-95 group"
            >
              <Printer size={22} className="group-hover:animate-bounce" />
              طباعة ({category === 'teacher' ? selectedTeacherIds.length : 1}) مستندات
            </button>
            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
               <div className="flex items-start gap-3 text-[10px] text-slate-500 font-bold leading-relaxed">
                  <Info size={14} className="shrink-0 text-indigo-500" />
                  <span>تلميح: عند اختيار عدة معلمين، سيتم توليد تقرير منفصل لكل معلم في صفحة مستقلة عند الطباعة.</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 p-4 xl:p-12 flex justify-center bg-slate-200/50 min-h-screen">
        {(
          (category === 'student' && !selectedId) || 
          (category === 'class' && !selectedClass) ||
          (category === 'teacher' && selectedTeacherIds.length === 0)
        ) ? (
          <div className="flex flex-col items-center justify-center py-40 text-slate-400 gap-6 animate-pulse">
            <div className="w-32 h-32 bg-slate-100 rounded-[3rem] flex items-center justify-center border-2 border-slate-200 border-dashed">
              <Eye size={64} className="opacity-20" />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-slate-600">المعاينة المباشرة</h3>
              <p className="font-bold text-slate-400 mt-2">يرجى اختيار الهدف ونوع التقرير للعرض</p>
            </div>
          </div>
        ) : (
          <div className="relative shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] ring-1 ring-slate-300 scale-[0.85] xl:scale-100 origin-top">
            <div className="bg-white w-[210mm] min-h-[297mm] p-0 overflow-hidden cursor-default pointer-events-none sm:pointer-events-auto">
              
              {category === 'student' && reportType === 'notice' && (
                <NotificationReport student={currentStudent} riskReasons={currentStudent?.analytics.riskReasons || []} />
              )}
              
              {category === 'student' && reportType === 'plan' && (
                <ImprovementPlanReport 
                  student={currentStudent} 
                  weakSubjects={currentStudent?.analytics.weakSubjects.map((name: string) => ({
                    name,
                    total: currentStudent.latestRecord?.subjects.find((sub: any) => sub.name === name)?.total || 0
                  })) || []} 
                />
              )}

              {category === 'student' && reportType === 'progress' && (
                <StudentProgressReport student={currentStudent} records={currentStudent?.allRecords || []} />
              )}

              {category === 'class' && reportType === 'class-sheet' && (
                <ClassPerformanceReport 
                  className={currentClassData?.grade || ''} 
                  section={currentClassData?.section || ''} 
                  records={currentClassData?.records || []} 
                  studentMap={data.students}
                />
              )}

              {category === 'teacher' && reportType === 'teacher-notice' && (
                <div className="space-y-0">
                  {selectedTeachersData.map(teacher => (
                    <TeacherNoticeReport 
                      key={teacher.id}
                      teacher={teacher}
                      students={teacher.students}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
