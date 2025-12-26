
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  ArrowLeftRight, 
  FileText, 
  Settings,
  Menu,
  X,
  GraduationCap,
  BarChartHorizontal
} from 'lucide-react';
import { AppState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activePath: string;
  onNavigate: (path: string) => void;
  data: AppState; // أضفنا البيانات للتحقق من وجود معلمين
}

const Layout: React.FC<LayoutProps> = ({ children, activePath, onNavigate, data }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const hasTeachers = data.teachers && data.teachers.length > 0;

  const navItems = [
    { id: 'dashboard', label: 'لوحة القيادة', icon: LayoutDashboard },
    { id: 'students', label: 'الطلاب', icon: Users },
    { id: 'teachers', label: 'المعلمون', icon: GraduationCap },
    ...(hasTeachers ? [{ id: 'teacher-comparison', label: 'مقارنة المعلمين', icon: BarChartHorizontal }] : []),
    { id: 'subjects', label: 'ذكاء المواد', icon: BookOpen },
    { id: 'risk', label: 'مركز المخاطر', icon: AlertTriangle },
    { id: 'comparison', label: 'مقارنة الفترات', icon: ArrowLeftRight },
    { id: 'reports', label: 'التقارير المطبوعة', icon: FileText },
    { id: 'settings', label: 'إدارة البيانات', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-['IBM_Plex_Sans_Arabic']" dir="rtl">
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 p-2 bg-white rounded-lg shadow-md md:hidden"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 right-0 z-40 w-64 bg-white border-l border-slate-200 transition-transform duration-300 md:translate-x-0
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10 overflow-hidden">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-100">
              <span className="text-white font-bold text-xl">إ</span>
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-slate-800 leading-tight">إشــراق</h1>
              <span className="text-[10px] text-slate-400 font-black tracking-widest uppercase">EDU ANALYTICS</span>
            </div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setIsOpen(false); }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${activePath === item.id 
                    ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-100 scale-[1.02]' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                `}
              >
                <item.icon size={20} className={activePath === item.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'} />
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 mb-1 uppercase">User Access</p>
              <p className="text-sm font-bold text-slate-700">مدير النظام</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:mr-64 transition-all duration-300">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 no-print flex justify-between items-center">
          <h2 className="text-lg font-black text-slate-800">
            {navItems.find(i => i.id === activePath)?.label}
          </h2>
          <div className="flex items-center gap-4">
             <div className="text-[11px] font-bold text-slate-400 hidden sm:block uppercase tracking-widest">
               {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
             </div>
             <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200" />
          </div>
        </header>

        <div className="p-8 pb-12 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
