import React from 'react';
import { AppState, AcademicRecord, Subject } from '../types';
// نفترض وجود these imports، إذا لم تكن موجودة سنقوم بحسابها محلياً
import { getSubjectStats, SubjectIntelligenceData } from '../services/analytics'; 
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend, AreaChart, Area, ComposedChart, Line, ReferenceLine
} from 'recharts';
import { 
  BookOpen, Target, Info, Clock, 
  Layers, Users, X, Search, Trophy, TrendingDown, 
  ChevronLeft, AlertCircle, Sparkles, Activity, ShieldAlert,
  BarChart3, BrainCircuit, Microscope, ArrowUpRight, TrendingUp,
  Lightbulb, Scale
} from 'lucide-react';

// --- دوال مساعدة إحصائية جديدة ---
const calculateMedian = (values: number[]) => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

// --- نافذة الطلاب (كما هي مع تحسينات طفيفة) ---
const StudentListModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  type: 'excellent' | 'weak' | 'decline' | 'improve';
  students: { id: string, name: string, score: number, previousScore?: number }[];
}> = ({ isOpen, onClose, title, subtitle, type, students }) => {
  if (!isOpen) return null;
  const [search, setSearch] = React.useState('');
  const filtered = students.filter(s => s.name.includes(search) || s.id.includes(search));

  const getTheme = () => {
    switch(type) {
      case 'excellent': case 'improve': return { bg: 'bg-emerald-600', light: 'bg-emerald-50', text: 'text-emerald-700', icon: Trophy };
      case 'weak': return { bg: 'bg-rose-600', light: 'bg-rose-50', text: 'text-rose-700', icon: ShieldAlert };
      case 'decline': return { bg: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-700', icon: TrendingDown };
    }
  };
  const theme = getTheme();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-white w-full max-w-2xl max-h-[85vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in duration-300">
        <div className={`p-8 border-b border-slate-100 flex justify-between items-center ${theme.light}`}>
          <div className="flex items-center gap-5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${theme.bg}`}>
              {type === 'improve' ? <TrendingUp size={28} /> : <theme.icon size={28} />}
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800">{title}</h3>
              <p className="text-slate-500 font-bold text-xs">{subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/50 rounded-full transition-colors text-slate-400">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 bg-white border-b border-slate-100">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="ابحث بالاسم أو الهوية..." 
              className="w-full pr-12 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none font-bold text-slate-700 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-white custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center opacity-40">
              <p className="font-bold">لا توجد نتائج</p>
            </div>
          ) : (
            filtered.map((s, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between hover:border-indigo-200 hover:bg-indigo-50/30 transition-all">
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${theme.light} ${theme.text}`}>{idx + 1}</span>
                  <div>
                    <p className="font-bold text-slate-800">{s.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold font-mono">{s.id}</p>
                  </div>
                </div>
                <div className="text-left">
                   <span className={`text-lg font-black ${theme.text}`}>{s.score}</span>
                   {(type === 'decline' || type === 'improve') && s.previousScore && (
                     <p className="text-[10px] text-slate-400 font-bold">
                       السابق: {s.previousScore} 
                       <span dir="ltr" className={`ml-1 ${type === 'improve' ? 'text-emerald-500' : 'text-rose-500'}`}>
                         ({s.score - s.previousScore > 0 ? '+' : ''}{s.score - s.previousScore})
                       </span>
                     </p>
                   )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// --- المكون الرئيسي ---
const SubjectIntelligence: React.FC<{ data: AppState }> = ({ data }) => {
  const [selectedGrade, setSelectedGrade] = React.useState<string>('الكل');
  // افتراضياً نختار الكل لرؤية التحليل الزمني
  const [modalState, setModalState] = React.useState<{ isOpen: boolean, type: any, title: string, subtitle: string, students: any[] }>({
    isOpen: false, type: 'excellent', title: '', subtitle: '', students: []
  });

  // 1. استخراج الصفوف
  const availableGrades = React.useMemo(() => {
    const grades = new Set<string>();
    data.records.forEach(r => grades.add(r.gradeLevel));
    return ['الكل', ...Array.from(grades)];
  }, [data.records]);

  // 2. تصفية البيانات حسب الصف (لأن تحليل الفجوة يحتاج جميع الفترات)
  const filteredRecords = React.useMemo(() => {
    return selectedGrade === 'الكل' 
      ? data.records 
      : data.records.filter(r => r.gradeLevel === selectedGrade);
  }, [data.records, selectedGrade]);

  // 3. حساب الإحصائيات (نفترض أن الدالة الخارجية موجودة، وإلا سنستخدم منطق مبسط)
  const stats = React.useMemo(() => getSubjectStats(filteredRecords, data.students), [filteredRecords, data.students]);
  const [selectedSubject, setSelectedSubject] = React.useState<SubjectIntelligenceData | null>(null);

  // تحديث المادة المختارة
  React.useEffect(() => {
    if (stats.length > 0 && !selectedSubject) {
      setSelectedSubject(stats[0]);
    } else if (selectedSubject) {
      // تحديث بيانات المادة المختارة عند تغيير الفلاتر
      const updated = stats.find(s => s.name === selectedSubject.name);
      if (updated) setSelectedSubject(updated);
    }
  }, [stats]);

  // 4. تحليل الفجوة الزمنية المتقدم (Cohort Analysis)
  const timeGapAnalysis = React.useMemo(() => {
    if (!selectedSubject) return null;

    // تجميع الدرجات حسب الفترة لنفس المادة
    const periodData: Record<string, { total: number, count: number, scores: number[], students: any[] }> = {};
    
    filteredRecords.forEach(record => {
      const subject = record.subjects.find(s => s.name === selectedSubject.name || selectedSubject.name.includes(s.name));
      if (subject) {
        if (!periodData[record.period]) {
          periodData[record.period] = { total: 0, count: 0, scores: [], students: [] };
        }
        periodData[record.period].total += subject.total;
        periodData[record.period].count += 1;
        periodData[record.period].scores.push(subject.total);
        periodData[record.period].students.push({ id: record.studentId, score: subject.total });
      }
    });

    const periods = Object.keys(periodData).sort();
    
    // حساب التطور (Improvement/Decline) للطلاب المشتركين بين الفترات
    let improvers: any[] = [];
    let decliners: any[] = [];
    let gapValue = 0;

    if (periods.length >= 2) {
      const p1 = periodData[periods[0]]; // الفترة الأولى (الأقدم)
      const p2 = periodData[periods[periods.length - 1]]; // الفترة الأخيرة (الأحدث)

      p2.students.forEach(s2 => {
        const s1 = p1.students.find((st: any) => st.id === s2.id);
        if (s1) {
          const diff = s2.score - s1.score;
          const studentInfo = { 
            id: s2.id, 
            name: data.students[s2.id]?.name || 'غير معروف', 
            score: s2.score, 
            previousScore: s1.score 
          };
          
          if (diff > 0) improvers.push(studentInfo);
          else if (diff < 0) decliners.push(studentInfo);
        }
      });

      const avgP1 = p1.total / p1.count;
      const avgP2 = p2.total / p2.count;
      gapValue = avgP2 - avgP1;
    }

    // تجهيز بيانات الرسم البياني
    const chartData = periods.map(p => {
      const scores = periodData[p].scores;
      return {
        name: p === 'P1' ? 'الفترة 1' : p === 'P2' ? 'الفترة 2' : p,
        avg: Math.round(periodData[p].total / periodData[p].count),
        median: calculateMedian(scores),
        min: Math.min(...scores),
        max: Math.max(...scores),
        studentCount: periodData[p].count
      };
    });

    return { chartData, improvers, decliners, gapValue, hasComparison: periods.length >= 2 };
  }, [selectedSubject, filteredRecords, data.students]);

  // 5. توليد التوصيات التربوية
  const educationalInsights = React.useMemo(() => {
    if (!selectedSubject || !timeGapAnalysis) return [];
    const tips = [];
    
    // تحليل الانحراف
    if (selectedSubject.standardDeviation > 15) {
      tips.push({
        title: "تباين شديد في المستوى",
        desc: "الفجوة بين أعلى وأقل درجة كبيرة جداً. يُنصح بتطبيق استراتيجية 'التمايز' (Differentiation) وتقسيم الطلاب لمجموعات حسب المستوى.",
        type: 'warning'
      });
    }

    // تحليل الفجوة الزمنية
    if (timeGapAnalysis.hasComparison) {
      if (timeGapAnalysis.gapValue < -5) {
        tips.push({
          title: "تراجع جماعي مقلق",
          desc: `انخفض متوسط الدرجات بمقدار ${Math.abs(Math.round(timeGapAnalysis.gapValue))} درجة. يجب مراجعة صعوبة اختبار الفترة الأخيرة أو طرق التدريس المستخدمة.`,
          type: 'danger'
        });
      } else if (timeGapAnalysis.gapValue > 5) {
        tips.push({
          title: "نمو أكاديمي ممتاز",
          desc: "هناك تحسن ملحوظ في متوسط الدرجات. يُنصح بتعزيز هذا التقدم ومكافأة الطلاب.",
          type: 'success'
        });
      }
    }

    // تحليل نسبة التعثر
    if (selectedSubject.failureRate > 20) {
      tips.push({
        title: "فاقد تعليمي مرتفع",
        desc: `أكثر من 20% من الطلاب لم يحققوا درجة النجاح. هذه المادة تتطلب خطة علاجية عاجلة وحصص تقوية مركزة.`,
        type: 'danger'
      });
    }

    return tips;
  }, [selectedSubject, timeGapAnalysis]);

  if (data.records.length === 0) return null;

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      
      {/* 1. Header & Filters */}
      <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50" />
        
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 relative z-10">
          <div>
            <div className="flex items-center gap-3 text-emerald-600 mb-2">
              <BrainCircuit size={24} />
              <span className="font-black uppercase tracking-widest text-xs">Analytics V2.0</span>
            </div>
            <h2 className="text-4xl font-black text-slate-800">التحليل الأكاديمي العميق</h2>
            <p className="text-slate-400 mt-2 font-medium">تحليل الفجوات الزمنية • تتبع النمو الفردي • مؤشرات الأداء</p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-200">
            {availableGrades.map(g => (
              <button
                key={g}
                onClick={() => setSelectedGrade(g)}
                className={`px-6 py-3 rounded-xl text-sm font-black transition-all ${selectedGrade === g ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:bg-white'}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 2. Sidebar: Subject Selector */}
        <div className="lg:col-span-3 space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
          {stats.map((s, i) => (
            <div 
              key={i}
              onClick={() => setSelectedSubject(s)}
              className={`p-6 rounded-[2rem] border cursor-pointer transition-all group ${selectedSubject?.name === s.name ? 'bg-slate-800 text-white shadow-xl scale-105' : 'bg-white border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30'}`}
            >
              <div className="flex justify-between items-start">
                <h4 className="font-black text-lg truncate w-full">{s.name}</h4>
                {selectedSubject?.name === s.name && <Activity size={18} className="text-emerald-400" />}
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <span className={`text-3xl font-black ${selectedSubject?.name === s.name ? 'text-emerald-400' : s.avg >= 80 ? 'text-emerald-600' : s.avg < 60 ? 'text-rose-500' : 'text-slate-800'}`}>
                    {Math.round(s.avg)}%
                  </span>
                  <p className={`text-[10px] font-bold ${selectedSubject?.name === s.name ? 'text-slate-400' : 'text-slate-400'}`}>المتوسط العام</p>
                </div>
                <div className={`text-xs font-bold px-3 py-1 rounded-full ${selectedSubject?.name === s.name ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {s.count} طالب
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3. Main Content */}
        <div className="lg:col-span-9 space-y-8">
          {selectedSubject && timeGapAnalysis && (
            <>
              {/* Top Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Median Card */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-3 text-slate-400 mb-4">
                    <Scale size={20} />
                    <span className="text-xs font-black uppercase">الوسيط الحسابي (Median)</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black text-slate-800">
                      {timeGapAnalysis.chartData[timeGapAnalysis.chartData.length -1]?.median || 0}
                    </span>
                    <span className="text-sm font-bold text-slate-400">درجة</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">يمثل الدرجة التي تتوسط نتائج الطلاب، وهي أدق من المتوسط في حال وجود درجات شاذة.</p>
                </div>

                {/* Gap Card */}
                <div className={`p-8 rounded-[2.5rem] border shadow-sm relative overflow-hidden ${timeGapAnalysis.gapValue >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                  <div className="flex items-center gap-3 mb-4 opacity-70">
                    <TrendingUp size={20} className={timeGapAnalysis.gapValue >= 0 ? 'text-emerald-700' : 'text-rose-700'} />
                    <span className={`text-xs font-black uppercase ${timeGapAnalysis.gapValue >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>
                      مؤشر النمو الزمني
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-5xl font-black ${timeGapAnalysis.gapValue >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {timeGapAnalysis.gapValue > 0 ? '+' : ''}{Math.round(timeGapAnalysis.gapValue)}%
                    </span>
                  </div>
                  <p className={`text-xs mt-2 font-bold ${timeGapAnalysis.gapValue >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {timeGapAnalysis.gapValue >= 0 ? 'تحسن في أداء الطلاب مقارنة بالفترة السابقة' : 'تراجع في متوسط الدرجات يحتاج لمتابعة'}
                  </p>
                </div>

                {/* Improvement Count */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between cursor-pointer hover:border-blue-200 transition-colors"
                     onClick={() => setModalState({
                       isOpen: true, type: 'improve', title: 'الطلاب المتحسنون', 
                       subtitle: 'طلاب ارتفعت درجاتهم عن الفترة السابقة', students: timeGapAnalysis.improvers
                     })}>
                  <div className="flex items-center gap-3 text-slate-400 mb-4">
                    <ArrowUpRight size={20} className="text-blue-500" />
                    <span className="text-xs font-black uppercase">الطلاب المتحسنون</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-5xl font-black text-slate-800">{timeGapAnalysis.improvers.length}</span>
                    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                      <Users size={20} />
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 font-bold mt-2">اضغط لعرض القائمة</p>
                </div>
              </div>

              {/* Advanced Chart Section */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Gap Analysis Chart */}
                <div className="xl:col-span-2 bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
                  <div className="flex justify-between items-center mb-8 px-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-800">تحليل الفجوة الزمنية</h3>
                      <p className="text-xs text-slate-400 font-bold mt-1">مقارنة المتوسط والوسيط بين الفترات</p>
                    </div>
                    <div className="flex gap-4 text-[10px] font-black">
                      <div className="flex items-center gap-2"><div className="w-3 h-3 bg-indigo-500 rounded-full"></div> المتوسط</div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-400 rounded-full"></div> الوسيط</div>
                    </div>
                  </div>
                  
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={timeGapAnalysis.chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} dy={10} />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)' }}
                          cursor={{ fill: '#f8fafc' }}
                        />
                        <Bar dataKey="avg" fill="#6366f1" barSize={40} radius={[10, 10, 10, 10]} fillOpacity={0.8} />
                        <Line type="monotone" dataKey="median" stroke="#34d399" strokeWidth={4} dot={{ r: 6, strokeWidth: 2, fill: 'white' }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Insights Panel */}
                <div className="xl:col-span-1 bg-slate-50 p-8 rounded-[3rem] border border-slate-100 flex flex-col">
                  <div className="flex items-center gap-3 mb-6">
                    <Lightbulb className="text-amber-500" fill="currentColor" fillOpacity={0.2} />
                    <h3 className="text-xl font-black text-slate-800">رؤى تربوية</h3>
                  </div>
                  
                  <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
                    {educationalInsights.length > 0 ? (
                      educationalInsights.map((insight, idx) => (
                        <div key={idx} className={`p-5 rounded-2xl border ${
                          insight.type === 'danger' ? 'bg-rose-100/50 border-rose-200' :
                          insight.type === 'success' ? 'bg-emerald-100/50 border-emerald-200' :
                          'bg-amber-100/50 border-amber-200'
                        }`}>
                          <h5 className={`font-black text-sm mb-2 ${
                            insight.type === 'danger' ? 'text-rose-800' :
                            insight.type === 'success' ? 'text-emerald-800' :
                            'text-amber-800'
                          }`}>{insight.title}</h5>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{insight.desc}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 text-slate-400">
                        <Info className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm font-bold">الأداء مستقر وضمن المعدلات الطبيعية.</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <button 
                      onClick={() => setModalState({
                        isOpen: true, type: 'decline', title: 'الطلاب المتراجعون',
                        subtitle: 'بحاجة لتدخل أكاديمي', students: timeGapAnalysis.decliners
                      })}
                      className="w-full py-4 bg-white border border-rose-200 text-rose-600 rounded-2xl font-black hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <TrendingDown size={18} />
                      عرض قائمة المتراجعين ({timeGapAnalysis.decliners.length})
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <StudentListModal 
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
        title={modalState.title}
        subtitle={modalState.subtitle}
        type={modalState.type}
        students={modalState.students}
      />
    </div>
  );
};

export default SubjectIntelligence;