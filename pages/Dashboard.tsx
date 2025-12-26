
import React from 'react';
import { 
  Users, TrendingUp, AlertCircle, BookOpen, GraduationCap, 
  Target, Award, Activity, ArrowUpRight, ArrowDownRight, 
  Calendar, Layers, Star, Zap, ShieldAlert, Info, ArrowLeftRight, Trophy
} from 'lucide-react';
import { AppState } from '../types';
import { analyzeStudent, getSubjectStats } from '../services/analytics';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend, AreaChart, Area
} from 'recharts';

const Dashboard: React.FC<{ data: AppState }> = ({ data }) => {
  const studentList = Object.keys(data.students);
  const totalStudents = studentList.length;
  
  const analytics = React.useMemo(() => 
    studentList.map(id => ({ id, ...analyzeStudent(data.records, id) })), 
  [data.records, data.students]);

  const highRisk = analytics.filter(a => a.riskLevel === 'مرتفع').length;
  const excellentStudents = analytics.filter(a => a.averageScore >= 90).length;
  const improved = analytics.filter(a => a.improvementTrend === 'تحسن').length;
  const avgScore = analytics.length > 0 
    ? analytics.reduce((s, a) => s + a.averageScore, 0) / analytics.length 
    : 0;

  // إحصائيات المواد
  const subjectStats = React.useMemo(() => 
    getSubjectStats(data.records, data.students).slice(0, 6), 
  [data.records, data.students]);

  // توزيع التقديرات للرسم البياني الدائري
  const gradeDistribution = React.useMemo(() => {
    const counts: Record<string, number> = { 'ممتاز': 0, 'جيد جداً': 0, 'جيد': 0, 'مقبول': 0, 'ضعيف': 0 };
    analytics.forEach(a => {
      const label = a.generalGrade.includes('جيد جدا') ? 'جيد جداً' : a.generalGrade;
      if (counts[label] !== undefined) counts[label]++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [analytics]);

  const GRADE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#64748b'];

  const kpis = [
    { 
      label: 'إجمالي الطلاب', 
      value: totalStudents, 
      sub: `${Array.from(new Set(data.records.map(r => r.classSection))).length} شعبة دراسية`,
      icon: Users, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50' 
    },
    { 
      label: 'متوسط التحصيل', 
      value: `${avgScore.toFixed(1)}%`, 
      sub: 'على مستوى المدرسة',
      icon: TrendingUp, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50' 
    },
    { 
      label: 'طلاب في منطقة الخطر', 
      value: highRisk, 
      sub: `${((highRisk / (totalStudents || 1)) * 100).toFixed(1)}% من الإجمالي`,
      icon: ShieldAlert, 
      color: 'text-rose-600', 
      bg: 'bg-rose-50',
      urgent: highRisk > 0
    },
    { 
      label: 'مؤشر التميز', 
      value: excellentStudents, 
      sub: 'طلاب بمعدل 90% فأعلى',
      icon: Award, 
      color: 'text-amber-600', 
      bg: 'bg-amber-50' 
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      
      {/* Welcome & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800">مرحباً بك في إشراق</h2>
          <p className="text-slate-400 font-bold mt-1 flex items-center gap-2">
            <Calendar size={16} />
            نظرة عامة على الأداء الأكاديمي للعام الدراسي الحالي
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-black text-slate-600">النظام نشط</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group ${kpi.urgent ? 'ring-2 ring-rose-100' : ''}`}>
            <div className={`absolute -right-4 -bottom-4 opacity-5 transition-transform group-hover:scale-110`}>
              <kpi.icon size={100} />
            </div>
            <div className="flex items-start justify-between relative z-10">
              <div className={`${kpi.bg} ${kpi.color} p-4 rounded-2xl shadow-inner`}>
                <kpi.icon size={24} />
              </div>
              {kpi.urgent && (
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
              )}
            </div>
            <div className="mt-6 relative z-10">
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{kpi.label}</p>
              <h3 className={`text-4xl font-black ${kpi.color.replace('text-', 'text-slate-')}`}>{kpi.value}</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-2 flex items-center gap-1">
                {/* Fixed: Added Info icon to imports */}
                <Info size={12} />
                {kpi.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Performance Chart */}
        <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <Activity className="text-emerald-500" />
                تحليل أداء المواد الدراسية
              </h3>
              <p className="text-xs text-slate-400 font-bold mt-1">توزيع متوسط الدرجات لأهم 6 مواد دراسية مرصودة</p>
            </div>
            <div className="flex gap-4 text-[10px] font-black bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                أداء مرتفع
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full" />
                أداء متدني
              </div>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} 
                  dy={10} 
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.1)', padding: '15px' }}
                />
                <Bar dataKey="avg" radius={[12, 12, 12, 12]} barSize={40}>
                  {subjectStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.avg < 60 ? '#ef4444' : '#10b981'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution Donut */}
        <div className="lg:col-span-4 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 mb-2">توزيع التقديرات</h3>
          <p className="text-xs text-slate-400 font-bold mb-8">الحالة العامة لكافة الطلاب</p>
          
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gradeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={GRADE_COLORS[index % GRADE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-2xl font-black text-slate-800">{totalStudents}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase">طالب</p>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {gradeDistribution.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: GRADE_COLORS[idx] }} />
                  <span className="text-xs font-bold text-slate-600">{entry.name}</span>
                </div>
                <span className="text-xs font-black text-slate-800">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Lists Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Intervention Needed */}
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
              <Zap className="text-rose-500 animate-pulse" />
              تدخلات عاجلة
            </h3>
            <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black">خطر مرتفع</span>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
            {analytics.filter(a => a.riskLevel === 'مرتفع').length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-300">
                <ShieldAlert size={48} className="mb-4 opacity-20" />
                <p className="font-bold">لا توجد تنبيهات خطرة حالياً</p>
              </div>
            ) : (
              analytics.filter(a => a.riskLevel === 'مرتفع').slice(0, 10).map(a => {
                const s = data.students[a.id];
                return (
                  <div key={a.id} className="p-5 rounded-[1.5rem] bg-rose-50/50 border border-rose-100 flex items-center gap-4 hover:bg-rose-50 transition-colors cursor-pointer">
                    <div className="w-10 h-10 bg-rose-600 text-white rounded-xl flex items-center justify-center font-black">
                      {s.name.charAt(0)}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-black text-slate-800 truncate">{s.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold text-rose-600">{a.averageScore.toFixed(1)}%</span>
                        <div className="w-1 h-1 bg-rose-200 rounded-full" />
                        <span className="text-[10px] font-bold text-slate-400">{a.weakSubjects.length} مواد تعثر</span>
                      </div>
                    </div>
                    {/* Fixed: Added ArrowLeftRight icon to imports */}
                    <ArrowLeftRight size={14} className="text-rose-300 rotate-180" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Excellence Board */}
        <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl flex flex-col h-[500px] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10">
            <Star size={120} className="text-amber-400" />
          </div>
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="text-lg font-black text-white flex items-center gap-3">
              <Award className="text-amber-400" />
              لوحة التميز
            </h3>
            <span className="px-3 py-1 bg-white/10 text-amber-400 rounded-full text-[10px] font-black">90% فأعلى</span>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2 relative z-10">
            {analytics.filter(a => a.averageScore >= 90).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-600">
                {/* Fixed: Added Trophy icon to imports */}
                <Trophy size={48} className="mb-4 opacity-20" />
                <p className="font-bold">بانتظار المتميزين...</p>
              </div>
            ) : (
              analytics.filter(a => a.averageScore >= 90).sort((a,b) => b.averageScore - a.averageScore).slice(0, 10).map(a => {
                const s = data.students[a.id];
                return (
                  <div key={a.id} className="p-5 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center gap-4 hover:bg-white/10 transition-colors">
                    <div className="w-10 h-10 bg-amber-500 text-white rounded-xl flex items-center justify-center font-black shadow-lg shadow-amber-500/20">
                      {s.name.charAt(0)}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-black text-white truncate">{s.name}</p>
                      <p className="text-[10px] font-bold text-amber-400 mt-1">{a.averageScore.toFixed(1)}% - ممتاز</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Insights & Trends */}
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col h-[500px]">
          <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-3">
            <Target className="text-indigo-500" />
            تحليلات سريعة
          </h3>
          <div className="space-y-6">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase">نسبة التحسن العام</p>
                  <h4 className="text-2xl font-black text-slate-800">{totalStudents ? ((improved / totalStudents) * 100).toFixed(0) : 0}%</h4>
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${totalStudents ? (improved / totalStudents) * 100 : 0}%` }} />
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <Layers size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-400">الفصول الأكثر نشاطاً</p>
                  <p className="text-sm font-bold text-slate-700">الصف الثالث المتوسط - شعبة أ</p>
                </div>
                <ArrowUpRight size={16} className="text-emerald-500" />
              </div>

              <div className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                  <Target size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-400">أكثر المواد صعوبة</p>
                  <p className="text-sm font-bold text-slate-700">{subjectStats[0]?.name || 'بانتظار البيانات'}</p>
                </div>
                <ArrowDownRight size={16} className="text-rose-500" />
              </div>
            </div>
            
            <div className="mt-auto p-5 bg-indigo-600 rounded-2xl text-white text-center shadow-xl shadow-indigo-100">
               <p className="text-[10px] font-black opacity-80 uppercase tracking-widest mb-1">جاهز للطباعة</p>
               <h4 className="text-sm font-bold">توليد تقرير الأداء الختامي</h4>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
