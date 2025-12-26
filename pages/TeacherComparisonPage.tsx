
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, Legend
} from 'recharts';
import { 
  Users, TrendingUp, BookOpen, GraduationCap, 
  ArrowLeftRight, Info, AlertCircle, Medal,
  Activity, BarChart3, Star, Target, Layers, Briefcase
} from 'lucide-react';
import { AppState, AcademicRecord, Teacher } from '../types';

const TeacherComparisonPage: React.FC<{ data: AppState }> = ({ data }) => {
  const [selectedSubject, setSelectedSubject] = React.useState<string>('الكل');

  // 1. استخراج المواد المتاحة للمقارنة
  const availableSubjects = React.useMemo(() => {
    const subjects = new Set<string>();
    data.teachers.forEach(t => subjects.add(t.subject));
    return ['الكل', ...Array.from(subjects)];
  }, [data.teachers]);

  // 2. محرك التحليل المطور: تجميع المعلمين وحساب المتوسط المرجح
  const teacherAnalytics = React.useMemo(() => {
    // تجميع المعلمين حسب الاسم (لأن المعلم قد يدرس أكثر من فصل)
    const groupedTeachers = new Map<string, { 
      name: string, 
      subject: string, 
      sections: string[], 
      grades: string[],
      totalScoreSum: number,
      totalStudentCount: number,
      excellenceCount: number,
      passCount: number
    }>();

    data.teachers.forEach(t => {
      if (selectedSubject !== 'الكل' && t.subject !== selectedSubject) return;

      if (!groupedTeachers.has(t.name)) {
        groupedTeachers.set(t.name, {
          name: t.name,
          subject: t.subject,
          sections: [],
          grades: [],
          totalScoreSum: 0,
          totalStudentCount: 0,
          excellenceCount: 0,
          passCount: 0
        });
      }

      const entry = groupedTeachers.get(t.name)!;
      if (!entry.sections.includes(t.classSection)) entry.sections.push(t.classSection);
      if (!entry.grades.includes(t.gradeLevel)) entry.grades.push(t.gradeLevel);

      // جلب السجلات لهذا الفصل والمادة
      const relevantRecords = data.records.filter(r => 
        r.gradeLevel.includes(t.gradeLevel) && 
        r.classSection === t.classSection
      );

      relevantRecords.forEach(r => {
        const sub = r.subjects.find(s => s.name === t.subject || s.normalizedName === t.subject);
        if (sub) {
          entry.totalScoreSum += sub.total;
          entry.totalStudentCount += 1;
          if (sub.total >= 90) entry.excellenceCount += 1;
          if (sub.total >= 50) entry.passCount += 1;
        }
      });
    });

    return Array.from(groupedTeachers.values()).map(t => ({
      name: t.name,
      subject: t.subject,
      avg: t.totalStudentCount > 0 ? Math.round(t.totalScoreSum / t.totalStudentCount) : 0,
      excellenceRate: t.totalStudentCount > 0 ? Math.round((t.excellenceCount / t.totalStudentCount) * 100) : 0,
      passRate: t.totalStudentCount > 0 ? Math.round((t.passCount / t.totalStudentCount) * 100) : 0,
      studentCount: t.totalStudentCount,
      sectionCount: t.sections.length,
      gradeLevels: t.grades.join('، ')
    })).sort((a, b) => b.avg - a.avg);
  }, [data, selectedSubject]);

  const stats = {
    topTeacher: teacherAnalytics[0],
    overallAvg: teacherAnalytics.length > 0 ? teacherAnalytics.reduce((a, b) => a + b.avg, 0) / teacherAnalytics.length : 0,
    totalStudents: teacherAnalytics.reduce((a, b) => a + b.studentCount, 0),
    totalSections: teacherAnalytics.reduce((a, b) => a + b.sectionCount, 0)
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header Panel */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-100 flex flex-col lg:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-emerald-600" />
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200">
            <BarChart3 size={40} />
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-800">مقارنة أداء المعلمين</h3>
            <p className="text-slate-400 font-bold mt-1">تحليل مجمع وشامل يعتمد مبدأ المتوسط المرجح للفصول</p>
          </div>
        </div>

        <div className="flex bg-slate-100 p-2 rounded-2xl border border-slate-200 w-full lg:w-auto overflow-x-auto">
          {availableSubjects.map(sub => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-6 py-3 rounded-xl text-xs font-black transition-all whitespace-nowrap ${selectedSubject === sub ? 'bg-white shadow-md text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group col-span-1 md:col-span-1">
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform">
            <Medal size={120} />
          </div>
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">الأعلى أداءً (مرجحاً)</p>
          <h4 className="text-xl font-black mb-1 truncate">{stats.topTeacher?.name || '---'}</h4>
          <p className="text-[10px] text-slate-400 font-bold">{stats.topTeacher?.subject} ({stats.topTeacher?.avg}%)</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">متوسط التحصيل العام</p>
          <div className="flex items-end gap-3">
            <h4 className="text-4xl font-black text-slate-800">{Math.round(stats.overallAvg)}%</h4>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">إجمالي الطلاب المشمولين</p>
          <div className="flex items-center gap-4">
             <h4 className="text-4xl font-black text-slate-800">{stats.totalStudents}</h4>
             <Users size={20} className="text-slate-300" />
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">إجمالي الفصول (الشعب)</p>
          <div className="flex items-center gap-4">
             <h4 className="text-4xl font-black text-slate-800">{stats.totalSections}</h4>
             <Layers size={20} className="text-slate-300" />
          </div>
        </div>
      </div>

      {/* Comparison Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Bar Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 px-2">
            <div>
              <h4 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <Activity className="text-emerald-500" />
                المقارنة التجميعية للأداء
              </h4>
              <p className="text-[10px] text-slate-400 font-bold mt-1">يتم حساب المتوسط لكل معلم بناءً على كافة الفصول المسندة إليه</p>
            </div>
            <div className="flex gap-4 text-[10px] font-black bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2"><span className="w-3 h-3 bg-emerald-500 rounded-full"></span> أداء متميز</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded-full"></span> أداء جيد</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 bg-rose-500 rounded-full"></span> بحاجة لدعم</div>
            </div>
          </div>

          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teacherAnalytics} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} 
                  dy={10} 
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.1)', padding: '15px' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-5 rounded-[1.5rem] shadow-2xl border border-slate-100 text-right space-y-3 min-w-[200px]">
                          <p className="font-black text-slate-800 border-b border-slate-50 pb-2">{data.name}</p>
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs font-bold">
                               <span className="text-slate-400">المتوسط المرجح:</span>
                               <span className="text-emerald-600">{data.avg}%</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold">
                               <span className="text-slate-400">عدد الفصول:</span>
                               <span className="text-indigo-600">{data.sectionCount}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold">
                               <span className="text-slate-400">إجمالي الطلاب:</span>
                               <span className="text-slate-700">{data.studentCount}</span>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="avg" radius={[12, 12, 12, 12]} barSize={45}>
                  {teacherAnalytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.avg >= 90 ? '#10b981' : entry.avg >= 75 ? '#34d399' : entry.avg >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Benchmarking & Workload */}
        <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-200 flex flex-col">
          <h4 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
             <Medal className="text-amber-500" />
             ترتيب الأداء والعبء
          </h4>
          <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
            {teacherAnalytics.map((t, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-emerald-200 transition-all relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${idx === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-black text-slate-800 text-sm group-hover:text-emerald-600 transition-colors line-clamp-1">{t.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                       <span className="text-[9px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500 flex items-center gap-1">
                          <Briefcase size={10} /> {t.sectionCount} فصول
                       </span>
                       <span className="text-[9px] font-bold bg-indigo-50 px-2 py-0.5 rounded text-indigo-600 flex items-center gap-1">
                          <Users size={10} /> {t.studentCount} طالب
                       </span>
                    </div>
                  </div>
                </div>
                <div className="text-left relative z-10">
                  <span className="text-lg font-black text-slate-800">{t.avg}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-5 bg-white rounded-2xl border border-slate-200">
             <div className="flex items-start gap-3 text-[10px] font-bold text-slate-500 leading-relaxed">
               <Info size={16} className="text-blue-500 shrink-0" />
               <span>تنبيه: الترتيب يعتمد على المتوسط الحسابي المرجح لكافة الطلاب، مما يعني أن المعلم الذي يدرس فصولاً متعددة بطلاب أكثر لديه ثقل إحصائي أكبر في المقارنة لضمان العدالة.</span>
             </div>
          </div>
        </div>
      </div>

      {/* Advanced Metrics (Grouped View) */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
        <h4 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3 px-4">
          <Target className="text-indigo-500" />
          مؤشرات الإتقان التراكمي للمعلمين
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-4 pb-4">
          {teacherAnalytics.slice(0, 8).map((t, i) => (
            <div key={i} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-xl transition-all group">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm font-black text-sm">
                   {t.name.charAt(0)}
                 </div>
                 <div className="overflow-hidden">
                    <p className="text-xs font-black text-slate-800 truncate">{t.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold">{t.subject}</p>
                 </div>
               </div>
               
               <div className="space-y-5">
                 <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-black">
                       <span className="text-slate-400">نسبة الإتقان (90+)</span>
                       <span className="text-emerald-600">{t.excellenceRate}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                       <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${t.excellenceRate}%` }} />
                    </div>
                 </div>
                 
                 <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-black pt-2">
                       <span className="text-slate-400">نسبة النجاح العامة</span>
                       <span className="text-indigo-600">{t.passRate}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${t.passRate}%` }} />
                    </div>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default TeacherComparisonPage;
