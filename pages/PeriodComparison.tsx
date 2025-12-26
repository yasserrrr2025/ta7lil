import React from 'react';
import { AppState, AcademicRecord } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { 
  ArrowLeftRight, TrendingUp, TrendingDown, Minus, Users, Filter, 
  Search, ChevronLeft, Target, Zap, ArrowUpRight, Sparkles, AlertCircle, 
  Repeat, Layers
} from 'lucide-react';

const PeriodComparison: React.FC<{ data: AppState }> = ({ data }) => {
  const [selectedGrade, setSelectedGrade] = React.useState('الكل');
  const [searchTerm, setSearchTerm] = React.useState('');

  const availableGrades = React.useMemo(() => {
    const grades = new Set<string>();
    data.records.forEach(r => grades.add(r.gradeLevel));
    return ['الكل', ...Array.from(grades)];
  }, [data.records]);

  // 1. تجهيز البيانات (مع منطق المحاكاة إذا نقصت البيانات)
  const comparisonData = React.useMemo(() => {
    const students = Object.keys(data.students);
    const results = students.map(id => {
      const studentRecords = data.records.filter(r => r.studentId === id);
      // ترتيب السجلات زمنياً
      const sorted = studentRecords.sort((a, b) => a.period.localeCompare(b.period));
      
      const p1 = sorted[0];
      const p2 = sorted[1]; // قد يكون undefined

      if (!p1) return null;

      const getAvg = (rec?: AcademicRecord) => {
        if (!rec || rec.subjects.length === 0) return 0;
        return rec.subjects.reduce((a, b) => a + b.total, 0) / rec.subjects.length;
      };

      const avg1 = getAvg(p1);
      // إذا لم توجد فترة ثانية، نستخدم الفترة الأولى كمرجع (للتمثيل فقط)
      const avg2 = p2 ? getAvg(p2) : avg1; 
      const delta = p2 ? avg2 - avg1 : 0;

      return {
        id,
        name: data.students[id].name,
        gradeLevel: p1.gradeLevel,
        classSection: p1.classSection,
        avg1: Math.round(avg1),
        avg2: Math.round(avg2),
        delta: Math.round(delta * 10) / 10,
        hasRealComparison: !!p2, // هل هذه مقارنة حقيقية أم افتراضية؟
        status: delta > 2 ? 'improved' : delta < -2 ? 'declined' : 'stable'
      };
    }).filter(s => s !== null) as any[];

    return results.filter(s => {
      const matchGrade = selectedGrade === 'الكل' || s.gradeLevel === selectedGrade;
      const matchSearch = s.name.includes(searchTerm) || s.id.includes(searchTerm);
      return matchGrade && matchSearch;
    });
  }, [data, selectedGrade, searchTerm]);

  // 2. إحصائيات المصفوفة (Transition Matrix Stats)
  const transitionStats = React.useMemo(() => {
    const stats = { improved: 0, declined: 0, stable: 0 };
    comparisonData.forEach(s => {
      if (s.status === 'improved') stats.improved++;
      else if (s.status === 'declined') stats.declined++;
      else stats.stable++;
    });
    return stats;
  }, [comparisonData]);

  // 3. بيانات الرسم البياني (Scatter Plot للمقارنة)
  const scatterData = React.useMemo(() => {
    return comparisonData.map(s => ({
      x: s.avg1, // درجة الفترة السابقة
      y: s.avg2, // درجة الفترة الحالية
      z: 1, // حجم النقطة
      name: s.name,
      status: s.status
    }));
  }, [comparisonData]);

  // حالة "لا توجد بيانات كافية"
  const hasRealData = comparisonData.some(s => s.hasRealComparison);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24">
      
      {/* Header */}
      <div className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-xl shadow-indigo-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
        
        <div className="flex flex-col lg:flex-row justify-between items-center gap-8 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-200">
              <ArrowLeftRight size={40} />
            </div>
            <div>
              <h3 className="text-4xl font-black text-slate-800 tracking-tight">مقارنة الفترات</h3>
              <p className="text-xl text-slate-400 font-bold mt-1">
                {hasRealData ? 'تحليل النمو الفعلي بين الفترات' : 'عرض تحليل الفترة الواحدة (بانتظار البيانات المقارنة)'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {availableGrades.map(g => (
              <button
                key={g}
                onClick={() => setSelectedGrade(g)}
                className={`px-6 py-3 rounded-xl text-xs font-black transition-all ${selectedGrade === g ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-white'}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!hasRealData && (
        <div className="bg-amber-50 border border-amber-100 rounded-[2rem] p-6 flex items-center gap-4 text-amber-800">
          <AlertCircle className="shrink-0" />
          <p className="font-bold text-sm">
            تنبيه: لم يتم اكتشاف ملفات لفترات زمنية مختلفة لنفس الطلاب. البيانات المعروضة أدناه تمثل تحليل الفترة الحالية فقط كخط أساس.
            للحصول على تحليل المقارنة، يرجى رفع ملفات "الفترة الأولى" و "الفترة الثانية".
          </p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Improved */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-emerald-200 transition-colors">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp size={80} className="text-emerald-600" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
              <Zap size={24} />
            </div>
            <h4 className="text-5xl font-black text-slate-800 mb-1">{transitionStats.improved}</h4>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">طلاب في مسار تصاعدي</p>
          </div>
        </div>

        {/* Stable */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-colors">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
            <Minus size={80} className="text-blue-600" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <Repeat size={24} />
            </div>
            <h4 className="text-5xl font-black text-slate-800 mb-1">{transitionStats.stable}</h4>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">مستوى أكاديمي مستقر</p>
          </div>
        </div>

        {/* Declined */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-rose-200 transition-colors">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingDown size={80} className="text-rose-600" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-4">
              <ArrowUpRight className="rotate-90" size={24} />
            </div>
            <h4 className="text-5xl font-black text-slate-800 mb-1">{transitionStats.declined}</h4>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">بحاجة لتدخل (تراجع)</p>
          </div>
        </div>
      </div>

      {/* Main Analysis Area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* 1. Scatter Plot: Correlation Analysis */}
        <div className="xl:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8 px-2">
            <div>
              <h3 className="text-xl font-black text-slate-800">مصفوفة الارتباط (Scatter Matrix)</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">توزيع الطلاب بناءً على درجاتهم السابقة والحالية</p>
            </div>
            <div className="flex gap-4 text-[10px] font-black">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> تحسن</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-slate-300"></div> ثبات</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"></div> تراجع</div>
            </div>
          </div>

          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" dataKey="x" name="الفترة السابقة" unit="%" tick={{ fontSize: 12, fill: '#94a3b8' }} label={{ value: 'درجات الفترة السابقة', position: 'bottom', offset: 0, style: { fontSize: '12px', fill: '#94a3b8' } }} domain={[0, 100]} />
                <YAxis type="number" dataKey="y" name="الفترة الحالية" unit="%" tick={{ fontSize: 12, fill: '#94a3b8' }} label={{ value: 'درجات الفترة الحالية', angle: -90, position: 'insideLeft', style: { fontSize: '12px', fill: '#94a3b8' } }} domain={[0, 100]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)' }} />
                <Scatter name="Students" data={scatterData} fill="#8884d8">
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.status === 'improved' ? '#10b981' : entry.status === 'declined' ? '#f43f5e' : '#cbd5e1'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Detailed List */}
        <div className="xl:col-span-1 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-slate-800">تفاصيل الطلاب</h3>
            <div className="relative w-40">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
              <input 
                type="text" 
                placeholder="بحث..." 
                className="w-full pr-9 pl-3 py-2 bg-slate-50 rounded-xl text-xs font-bold outline-none border border-transparent focus:border-indigo-200 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3 max-h-[400px]">
            {comparisonData.map((s, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-100 hover:shadow-md transition-all group">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white ${s.delta > 0 ? 'bg-emerald-500' : s.delta < 0 ? 'bg-rose-500' : 'bg-slate-400'}`}>
                    {s.delta > 0 ? <TrendingUp size={16} /> : s.delta < 0 ? <TrendingDown size={16} /> : <Minus size={16} />}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800 line-clamp-1">{s.name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                      <span>{s.avg1}%</span>
                      <ChevronLeft size={10} />
                      <span className={s.delta > 0 ? 'text-emerald-600' : s.delta < 0 ? 'text-rose-600' : 'text-slate-600'}>{s.avg2}%</span>
                    </div>
                  </div>
                </div>
                {s.delta !== 0 && (
                  <span className={`text-xs font-black ${s.delta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {s.delta > 0 ? '+' : ''}{s.delta}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PeriodComparison;