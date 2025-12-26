
import React from 'react';
import { 
  Upload, GraduationCap, Search, FileUp, Info, 
  CheckCircle2, AlertCircle, X, Trash2, UserPlus, 
  LayoutGrid, List, BookOpen, Layers
} from 'lucide-react';
import { AppState, Teacher } from '../types';
import { storage } from '../services/storage';

declare const XLSX: any;

const TeachersPage: React.FC<{ data: AppState, onUpdate: (state: AppState) => void }> = ({ data, onUpdate }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isUploading, setIsUploading] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      if (rows.length < 2) throw new Error("الملف فارغ");

      const headers = rows[0].map(h => String(h || "").trim());
      
      // منطق ذكي للتعرف على الأعمدة
      const mapping = {
        name: headers.findIndex(h => h.includes("اسم") || h.includes("المعلم") || h.includes("Teacher")),
        subject: headers.findIndex(h => h.includes("مادة") || h.includes("المادة") || h.includes("Subject")),
        grade: headers.findIndex(h => h.includes("صف") || h.includes("الصف") || h.includes("Grade")),
        section: headers.findIndex(h => h.includes("فصل") || h.includes("الفصل") || h.includes("Section") || h.includes("شعبة"))
      };

      const newTeachers: Teacher[] = [];
      rows.slice(1).forEach((row, idx) => {
        const name = String(row[mapping.name] || "").trim();
        if (name && name !== "undefined") {
          newTeachers.push({
            id: `T-${Date.now()}-${idx}`,
            name: name,
            subject: String(row[mapping.subject] || "غير محدد").trim(),
            gradeLevel: String(row[mapping.grade] || "غير محدد").trim(),
            classSection: String(row[mapping.section] || "1").trim()
          });
        }
      });

      const updatedData = { ...data, teachers: [...data.teachers, ...newTeachers] };
      onUpdate(updatedData);
      alert(`تم استيراد ${newTeachers.length} معلم بنجاح!`);
    } catch (err) {
      alert("فشل في قراءة الملف. تأكد من أنه ملف Excel صالح.");
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const removeTeacher = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المعلم؟")) {
      const updated = data.teachers.filter(t => t.id !== id);
      onUpdate({ ...data, teachers: updated });
    }
  };

  const filteredTeachers = data.teachers.filter(t => 
    t.name.includes(searchTerm) || t.subject.includes(searchTerm)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-100 flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-6 text-center lg:text-right">
          <div className="w-20 h-20 bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200 shrink-0">
            <GraduationCap size={40} />
          </div>
          <div>
            <h3 className="text-4xl font-black text-slate-800 mb-1">إدارة المعلمين</h3>
            <p className="text-lg text-slate-400 font-bold">ربط الكوادر التعليمية بالفصول والمواد الدراسية</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <label className={`cursor-pointer bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-3 shadow-xl hover:bg-slate-800 transition-all ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
            <FileUp size={20} />
            {isUploading ? 'جاري الرفع...' : 'رفع ملف المعلمين (Excel)'}
            <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Left Column: List & Stats */}
        <div className="xl:col-span-3 space-y-6">
          
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="ابحث عن معلم أو مادة..." 
                className="w-full pr-12 pl-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}>
                <LayoutGrid size={20} />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}>
                <List size={20} />
              </button>
            </div>
          </div>

          {/* Teachers Display */}
          {filteredTeachers.length === 0 ? (
            <div className="bg-white py-32 rounded-[3rem] border border-slate-200 border-dashed text-center">
              <div className="w-24 h-24 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
                <UserPlus size={48} />
              </div>
              <h4 className="text-xl font-black text-slate-600">لا يوجد معلمون مضافون</h4>
              <p className="text-slate-400 font-bold mt-2">قم برفع ملف الإكسل لبدء بناء قاعدة بيانات المعلمين</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTeachers.map(t => (
                <div key={t.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      <GraduationCap size={28} />
                    </div>
                    <button onClick={() => removeTeacher(t.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <h4 className="text-lg font-black text-slate-800 mb-4 line-clamp-1">{t.name}</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <BookOpen size={14} className="text-emerald-500" />
                      <span>{t.subject}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Layers size={14} className="text-indigo-500" />
                      <span>{t.gradeLevel} - فصل ({t.classSection})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="p-5">اسم المعلم</th>
                    <th className="p-5">المادة الدراسية</th>
                    <th className="p-5">الصف / الفصل</th>
                    <th className="p-5 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTeachers.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-5 font-black text-slate-800 text-sm">{t.name}</td>
                      <td className="p-5 font-bold text-emerald-600 text-sm">{t.subject}</td>
                      <td className="p-5 font-bold text-slate-500 text-sm">{t.gradeLevel} - ({t.classSection})</td>
                      <td className="p-5 text-left">
                        <button onClick={() => removeTeacher(t.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Guide & Info */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Info size={100} />
            </div>
            <h4 className="text-xl font-black mb-6 flex items-center gap-3">
              <AlertCircle className="text-emerald-400" /> دليل البيانات
            </h4>
            <p className="text-sm font-bold text-slate-400 leading-relaxed mb-8">
              لضمان قراءة الملف بشكل صحيح، يفضل أن يحتوي ملف الإكسل على الرؤوس التالية في السطر الأول:
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <CheckCircle2 className="text-emerald-400" size={18} />
                <div className="text-xs">
                  <p className="font-black text-white uppercase mb-0.5">اسم المعلم</p>
                  <p className="text-slate-500 font-bold italic">أو "Teacher Name"</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <CheckCircle2 className="text-emerald-400" size={18} />
                <div className="text-xs">
                  <p className="font-black text-white uppercase mb-0.5">المادة</p>
                  <p className="text-slate-500 font-bold italic">أو "Subject"</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <CheckCircle2 className="text-emerald-400" size={18} />
                <div className="text-xs">
                  <p className="font-black text-white uppercase mb-0.5">الصف</p>
                  <p className="text-slate-500 font-bold italic">أو "Grade"</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <CheckCircle2 className="text-emerald-400" size={18} />
                <div className="text-xs">
                  <p className="font-black text-white uppercase mb-0.5">الفصل</p>
                  <p className="text-slate-500 font-bold italic">أو "Class / Section"</p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-dashed border-white/20">
               <p className="text-[10px] text-slate-500 font-bold leading-relaxed italic">
                 * ملاحظة: المحرك الذكي سيتعرف على البيانات حتى لو لم تكن الرؤوس مطابقة 100% طالما تحتوي على الكلمات الأساسية.
               </p>
            </div>
          </div>

          <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100">
             <h5 className="font-black text-emerald-800 text-lg mb-2">إجمالي الكادر</h5>
             <p className="text-4xl font-black text-emerald-600">{data.teachers.length}</p>
             <div className="mt-4 pt-4 border-t border-emerald-200/50">
                <p className="text-[10px] font-black text-emerald-700 uppercase">موزعون على</p>
                <p className="text-sm font-bold text-emerald-900">{Array.from(new Set(data.teachers.map(t => t.subject))).length} مواد دراسية</p>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TeachersPage;
