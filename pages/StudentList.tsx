
import React from 'react';
import { 
  Search, Filter, Eye, TrendingUp, TrendingDown, Minus, 
  X, BookOpen, UserCheck, AlertCircle, Users, GraduationCap,
  Trophy, ShieldAlert, ChevronDown, LayoutGrid, List
} from 'lucide-react';
import { AppState, Student, StudentAnalytics, AcademicRecord } from '../types';
import { analyzeStudent } from '../services/analytics';

const StudentModal: React.FC<{ 
  isOpen: boolean, 
  onClose: () => void, 
  student: Student, 
  analytics: StudentAnalytics,
  record?: AcademicRecord 
}> = ({ isOpen, onClose, student, analytics, record }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in duration-300">
        {/* Header */}
        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-8">
            <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-emerald-100">
              {student.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-3xl font-black text-slate-800">{student.name}</h3>
              <p className="text-slate-500 font-bold text-lg mt-1">الهوية: <span className="font-mono">{student.nationalId}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-slate-200 rounded-full transition-all text-slate-400">
            <X size={28} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center text-center">
              <p className="text-slate-400 text-xs font-black uppercase mb-2">المعدل العام</p>
              <h4 className="text-4xl font-black text-emerald-600">{analytics.averageScore.toFixed(1)}%</h4>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-4 overflow-hidden">
                 <div className="h-full bg-emerald-500" style={{ width: `${analytics.averageScore}%` }} />
              </div>
            </div>
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center text-center">
              <p className="text-slate-400 text-xs font-black uppercase mb-2">التقدير الحالي</p>
              <h4 className="text-4xl font-black text-blue-600">{analytics.generalGrade}</h4>
              <p className="text-[10px] text-slate-400 font-bold mt-2 italic">بناءً على نتائج الفترة الأخيرة</p>
            </div>
            <div className={`p-8 rounded-[2rem] border shadow-sm flex flex-col justify-center text-center ${analytics.riskLevel === 'مرتفع' ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
              <p className="text-slate-400 text-xs font-black uppercase mb-2">مستوى المخاطر</p>
              <h4 className={`text-4xl font-black ${analytics.riskLevel === 'مرتفع' ? 'text-rose-600' : 'text-slate-800'}`}>{analytics.riskLevel}</h4>
            </div>
          </div>

          <div className="space-y-10">
            <div className="flex items-center justify-between border-b border-slate-100 pb-6">
               <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                 <BookOpen className="text-emerald-600" />
                 بطاقة الأداء الدراسي
               </h3>
               <span className="bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-black">
                 {record?.gradeLevel} - فصل ({record?.classSection})
               </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {record?.subjects.map((sub, idx) => (
                <div key={idx} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between hover:scale-[1.02] transition-all cursor-default">
                  <div>
                    <p className="font-black text-slate-700 text-lg">{sub.name}</p>
                    <p className={`text-xs font-bold mt-1 ${sub.total >= 90 ? 'text-emerald-600' : sub.total < 50 ? 'text-rose-600' : 'text-slate-400'}`}>
                      {sub.gradeLabel}
                    </p>
                  </div>
                  <div className="text-left">
                    <span className={`text-3xl font-black ${sub.total < 50 ? 'text-rose-600' : 'text-slate-800'}`}>
                      {sub.total}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentList: React.FC<{ data: AppState, onViewProfile: (id: string) => void }> = ({ data, onViewProfile }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedStudent, setSelectedStudent] = React.useState<{ id: string, student: Student, analytics: StudentAnalytics, record?: AcademicRecord } | null>(null);
  
  const studentIds = Object.keys(data.students);
  const analyticsList = studentIds.map(id => analyzeStudent(data.records, id));
  
  const stats = {
    total: studentIds.length,
    excellent: analyticsList.filter(a => a.averageScore >= 90).length,
    atRisk: analyticsList.filter(a => a.riskLevel === 'مرتفع').length,
    improving: analyticsList.filter(a => a.improvementTrend === 'تحسن').length
  };

  const filteredIds = studentIds.filter(id => 
    data.students[id].name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    id.includes(searchTerm)
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* 1. Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'إجمالي الطلاب', value: stats.total, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'طلاب متميزون', value: stats.excellent, icon: Trophy, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'طلاب في خطر', value: stats.atRisk, icon: ShieldAlert, color: 'text-rose-600', bg: 'bg-rose-50' },
          { label: 'طلاب متحسنون', value: stats.improving, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
            <div className={`${s.bg} ${s.color} w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-inner`}>
              <s.icon size={28} />
            </div>
            <div>
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{s.label}</p>
              <h4 className="text-3xl font-black text-slate-800">{s.value}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Control & Search Bar */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-6 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
          <input 
            type="text"
            placeholder="بحث باسم الطالب أو رقم الهوية أو المادة..."
            className="w-full pr-16 pl-6 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none font-bold text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full xl:w-auto">
          <button className="flex-1 xl:flex-none flex items-center justify-center gap-3 px-8 py-5 border-2 border-slate-100 rounded-2xl text-slate-600 font-black text-sm hover:bg-slate-50 transition-all">
            <Filter size={18} />
            تصفية النتائج
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      {/* 3. Students Table */}
      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                <th className="p-8">الطالب والمعلومات الأساسية</th>
                <th className="p-8">مستوى التحصيل</th>
                <th className="p-8">التقدير العام</th>
                <th className="p-8">المؤشر الأكاديمي</th>
                <th className="p-8 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredIds.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-32 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-20">
                      <Search size={64} />
                      <p className="text-2xl font-black">لم يتم العثور على نتائج</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredIds.map(id => {
                  const s = data.students[id];
                  const sa = analyzeStudent(data.records, id);
                  const latestRecord = data.records.filter(r => r.studentId === id).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
                  
                  return (
                    <tr 
                      key={id} 
                      className="group hover:bg-slate-50/50 transition-all cursor-pointer border-r-4 border-transparent hover:border-emerald-500"
                      onClick={() => setSelectedStudent({ id, student: s, analytics: sa, record: latestRecord })}
                    >
                      <td className="p-8">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-xl text-slate-400 group-hover:bg-emerald-600 group-hover:text-white transition-all shrink-0 shadow-inner">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-slate-800 text-lg leading-tight mb-1">{s.name}</p>
                            <p className="text-xs text-slate-400 font-black tracking-tight flex items-center gap-2">
                               <span className="bg-slate-100 px-2 py-0.5 rounded uppercase">ID: {id}</span>
                               <span className="w-1 h-1 bg-slate-300 rounded-full" />
                               <span>{latestRecord?.gradeLevel}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-8">
                        <div className="flex flex-col gap-2 min-w-[150px]">
                          <div className="flex justify-between items-end">
                            <span className="text-2xl font-black text-slate-700">{sa.averageScore.toFixed(0)}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                             <div className={`h-full rounded-full transition-all duration-1000 ${sa.averageScore < 60 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${sa.averageScore}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="p-8">
                        <span className={`px-4 py-2 rounded-xl text-xs font-black shadow-sm inline-block
                          ${sa.averageScore >= 90 ? 'bg-emerald-50 text-emerald-600' : 
                            sa.averageScore >= 75 ? 'bg-blue-50 text-blue-600' : 
                            sa.averageScore >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                          {sa.generalGrade}
                        </span>
                      </td>
                      <td className="p-8">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${sa.improvementTrend === 'تحسن' ? 'bg-emerald-100 text-emerald-600' : sa.improvementTrend === 'تراجع' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'}`}>
                            {sa.improvementTrend === 'تحسن' ? <TrendingUp size={18} /> : 
                             sa.improvementTrend === 'تراجع' ? <TrendingDown size={18} /> :
                             <Minus size={18} />}
                          </div>
                          <span className="text-xs font-black text-slate-500">{sa.improvementTrend}</span>
                        </div>
                      </td>
                      <td className="p-8 text-left">
                        <div className="w-12 h-12 flex items-center justify-center text-slate-300 group-hover:text-emerald-600 group-hover:bg-emerald-50 rounded-2xl transition-all">
                          <Eye size={24} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <StudentModal 
          isOpen={!!selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
          student={selectedStudent.student}
          analytics={selectedStudent.analytics}
          record={selectedStudent.record}
        />
      )}
    </div>
  );
};

export default StudentList;
