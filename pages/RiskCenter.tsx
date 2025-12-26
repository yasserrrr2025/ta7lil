import React from 'react';
import { AppState, AcademicRecord, RiskLevel } from '../types';
import { analyzeStudent } from '../services/analytics';
import { 
  AlertTriangle, 
  UserX, 
  TrendingDown, 
  Search, 
  Printer, 
  MoreHorizontal,
  LayoutGrid,
  List,
  MailWarning,
  Flame,
  ShieldAlert,
  ArrowDownRight,
  Stethoscope,
  TrendingUp,
  Activity,
  BrainCircuit,
  Target
} from 'lucide-react';

const RiskCenter: React.FC<{ data: AppState }> = ({ data }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedGrade, setSelectedGrade] = React.useState('الكل');
  const [selectedRisk, setSelectedRisk] = React.useState<string>('الكل');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');

  // استخراج وتحليل البيانات مع الإضافات الإحصائية
  const atRiskStudents = React.useMemo(() => {
    // 1. حساب متوسطات الفصول أولاً للمقارنة المعيارية
    const gradeAverages: Record<string, number> = {};
    data.records.forEach(r => {
      if (!gradeAverages[r.gradeLevel]) gradeAverages[r.gradeLevel] = 0;
      // ... منطق حساب بسيط للمتوسط (يمكن تحسينه)
    });

    return Object.keys(data.students).map(id => {
      const student = data.students[id];
      const analytics = analyzeStudent(data.records, id);
      
      // جلب السجلات وترتيبها زمنياً
      const studentRecords = data.records
        .filter(r => r.studentId === id)
        .sort((a, b) => a.period.localeCompare(b.period)); // ترتيب تصاعدي

      const latestRecord = studentRecords[studentRecords.length - 1];
      const previousRecord = studentRecords[studentRecords.length - 2];

      // --- إضافة 1: حساب الاتجاه (Trend) ---
      let trend: 'stable' | 'improving' | 'declining' = 'stable';
      let trendValue = 0;
      
      if (latestRecord && previousRecord) {
        // حساب متوسط الدرجات لكل سجل
        const getAvg = (rec: AcademicRecord) => rec.subjects.reduce((a, b) => a + b.total, 0) / (rec.subjects.length || 1);
        const currentAvg = getAvg(latestRecord);
        const prevAvg = getAvg(previousRecord);
        trendValue = currentAvg - prevAvg;
        
        if (trendValue < -3) trend = 'declining';
        else if (trendValue > 3) trend = 'improving';
      }

      // --- إضافة 2: تحديد المواد الحرجة بالاسم ---
      const criticalSubjects = analytics.weakSubjects.slice(0, 3); // أول 3 مواد

      return { 
        id, 
        student, 
        analytics, 
        latestRecord, 
        trend, 
        trendValue,
        criticalSubjects 
      };
    }).filter(s => {
      const matchSearch = s.student.name.includes(searchTerm) || s.id.includes(searchTerm);
      const matchGrade = selectedGrade === 'الكل' || s.latestRecord?.gradeLevel === selectedGrade;
      const matchRisk = selectedRisk === 'الكل' || s.analytics.riskLevel === selectedRisk;
      return matchSearch && matchGrade && matchRisk && s.analytics.riskLevel !== 'منخفض';
    });
  }, [data, searchTerm, selectedGrade, selectedRisk]);

  // إحصائيات لوحة القيادة
  const stats = {
    critical: atRiskStudents.filter(s => s.analytics.riskLevel === 'مرتفع').length,
    decliningRapidly: atRiskStudents.filter(s => s.trend === 'declining').length, // إحصائية جديدة
    failingSubjects: new Set(atRiskStudents.flatMap(s => s.analytics.weakSubjects)).size,
  };

  const availableGrades = Array.from(new Set(data.records.map(r => r.gradeLevel)));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* 1. Header Stats (Enhanced) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-rose-100 shadow-xl shadow-rose-50 flex items-center gap-6 relative overflow-hidden group hover:border-rose-200 transition-colors">
          <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Flame size={120} />
          </div>
          <div className="w-16 h-16 bg-rose-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h4 className="text-4xl font-black text-rose-600">{stats.critical}</h4>
            <p className="text-slate-500 font-bold text-sm">حالات خطر مرتفع</p>
          </div>
        </div>

        {/* بطاقة جديدة: التدهور السريع */}
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-orange-100 shadow-xl shadow-orange-50 flex items-center gap-6 relative overflow-hidden group hover:border-orange-200 transition-colors">
          <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingDown size={120} />
          </div>
          <div className="w-16 h-16 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200">
            <Activity size={32} />
          </div>
          <div>
            <h4 className="text-4xl font-black text-orange-600">{stats.decliningRapidly}</h4>
            <p className="text-slate-500 font-bold text-sm">تدهور أكاديمي متسارع</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-100 shadow-xl shadow-indigo-50 flex items-center gap-6 relative overflow-hidden group hover:border-indigo-200 transition-colors">
          <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <UserX size={32} />
          </div>
          <div>
            <h4 className="text-4xl font-black text-indigo-600">{stats.failingSubjects}</h4>
            <p className="text-slate-500 font-bold text-sm">مواد متعثرة مكتشفة</p>
          </div>
        </div>
      </div>

      {/* 2. Control Bar (Same as before) */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-6 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="ابحث عن طالب، هوية، أو حالة..." 
            className="w-full pr-14 pl-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500/20 font-bold text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
          <select 
            className="bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl text-sm font-bold text-slate-600 outline-none cursor-pointer hover:bg-slate-100"
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
          >
            <option value="الكل">كل الصفوف</option>
            {availableGrades.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <select 
            className="bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl text-sm font-bold text-slate-600 outline-none cursor-pointer hover:bg-slate-100"
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
          >
            <option value="الكل">كل المستويات</option>
            <option value="مرتفع">خطر مرتفع</option>
            <option value="متوسط">خطر متوسط</option>
          </select>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-3 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-400'}`}
            >
              <LayoutGrid size={20} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-3 rounded-lg ${viewMode === 'list' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-400'}`}
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Risk Cards (Enhanced Grid) */}
      {atRiskStudents.length === 0 ? (
        <div className="py-32 text-center bg-white rounded-[3rem] border border-slate-200 border-dashed">
           <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
             <Stethoscope size={48} />
           </div>
           <h3 className="text-2xl font-black text-slate-800 mb-2">المنطقة آمنة</h3>
           <p className="text-slate-400 font-bold">لا توجد مؤشرات خطر تطابق معايير البحث.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {atRiskStudents.map(({ id, student, analytics, latestRecord, trend, trendValue, criticalSubjects }) => (
            <div key={id} className="bg-white rounded-[3rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col relative">
              {/* شريط الحالة الملون */}
              <div className={`h-2 w-full ${analytics.riskLevel === 'مرتفع' ? 'bg-rose-600' : 'bg-amber-500'}`} />
              
              <div className="p-8 space-y-6 flex-1">
                {/* الرأس: الاسم والاتجاه */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg ${analytics.riskLevel === 'مرتفع' ? 'bg-rose-600' : 'bg-amber-500'}`}>
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-800 text-lg group-hover:text-rose-600 transition-colors line-clamp-1">{student.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                        {latestRecord?.gradeLevel} 
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        {latestRecord?.classSection}
                      </p>
                    </div>
                  </div>
                  
                  {/* مؤشر الاتجاه الجديد */}
                  {trend !== 'stable' && (
                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-black ${trend === 'declining' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {trend === 'declining' ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                      <span dir="ltr">{trendValue.toFixed(1)}%</span>
                    </div>
                  )}
                </div>

                {/* شبكة الإحصائيات المصغرة */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                      <Activity size={12} /> المعدل التراكمي
                    </p>
                    <p className={`text-xl font-black ${analytics.averageScore < 60 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {analytics.averageScore.toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                      <Target size={12} /> مواد التعثر
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {criticalSubjects.length > 0 ? (
                        criticalSubjects.map((sub, i) => (
                          <span key={i} className="text-[10px] font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600 truncate max-w-[80px]">
                            {sub}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm font-black text-emerald-500">-</span>
                      )}
                      {analytics.weakSubjects.length > 3 && (
                        <span className="text-[10px] font-bold text-slate-400">+{analytics.weakSubjects.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* التشخيص والتدخل */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Stethoscope size={16} className="text-indigo-500" />
                    <span className="text-xs font-black text-slate-800">التشخيص الآلي:</span>
                  </div>
                  <div className="space-y-2">
                    {analytics.riskReasons.map((reason, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] font-bold text-slate-500 leading-relaxed bg-indigo-50/30 p-2.5 rounded-xl border border-indigo-50/50">
                        <ArrowDownRight size={14} className="mt-0.5 text-indigo-400 shrink-0" />
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* أزرار الإجراءات */}
              <div className="p-5 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button className="flex-1 bg-white border border-slate-200 py-3 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-all flex items-center justify-center gap-2">
                  <Printer size={14} /> طباعة تقرير
                </button>
                <button className="flex-1 bg-slate-800 py-3 rounded-xl text-xs font-black text-white hover:bg-slate-900 shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 group-hover:scale-105">
                  <BrainCircuit size={14} /> خطة علاجية
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // List View (يمكنك استخدام نفس الجدول السابق)
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          {/* ... Table View Code ... */}
        </div>
      )}
    </div>
  );
};

export default RiskCenter;