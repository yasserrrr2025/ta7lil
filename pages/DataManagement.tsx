
import React from 'react';
import { 
  Upload, FileUp, ClipboardPaste, Loader2, Sparkles, Zap, 
  Info, ExternalLink, ShieldCheck, FileSpreadsheet, Download,
  CheckCircle2, AlertCircle
} from 'lucide-react';
import { parseCertificateText } from '../services/parser';
import { ocrService } from '../services/ocr';
import { storage } from '../services/storage';
import { AppState, Student, AcademicRecord } from '../types';

const DataManagement: React.FC<{ data: AppState, onUpdate: (state: AppState) => void }> = ({ data, onUpdate }) => {
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [statusMsg, setStatusMsg] = React.useState('');
  const [log, setLog] = React.useState<{type: 'info' | 'success' | 'raw' | 'error', msg: string}[]>([]);

  const processExcelData = (excelData: any[], sourceName: string) => {
    const finalStudents: Record<string, Student> = {};
    const finalRecords: AcademicRecord[] = [];

    excelData.forEach(item => {
      if (item.id === "غير موجود") return;

      const student: Student = { nationalId: item.id, name: item.name };
      finalStudents[item.id] = student;

      const record: AcademicRecord = {
        id: crypto.randomUUID(),
        studentId: item.id,
        gradeLevel: item.gradeLevel || "غير محدد",
        classSection: item.classSection || "1",
        period: item.period || 'P1',
        academicYear: "1446",
        subjects: item.subjects.map((s: any) => ({
          name: s.name,
          normalizedName: s.name,
          total: s.total,
          gradeLabel: s.gradeLabel
        })),
        updatedAt: new Date().toISOString(),
        sourceFile: sourceName
      };
      finalRecords.push(record);
    });

    const newState = storage.mergeData({ students: finalStudents, records: finalRecords });
    onUpdate(newState);
    setLog(prev => [...prev, { type: 'success', msg: `✅ تم استيراد بيانات ${excelData.length} طالب بنجاح من ملف: ${sourceName}` }]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setLog([{ type: 'info', msg: `🚀 بدء المعالجة لـ ${files.length} ملف...` }]);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(0);
      try {
        const result = await ocrService.extractText(file, (status, p) => {
          setStatusMsg(status);
          setProgress(p);
        });
        
        if (result.method === 'excel' && result.data) {
          processExcelData(result.data, file.name);
        } else {
          setLog(prev => [...prev, { type: 'error', msg: `⚠️ يرجى استخدام ملفات Excel المستخرجة من أداة مدرستي للحصول على أفضل النتائج.` }]);
        }
      } catch (err) {
        setLog(prev => [...prev, { type: 'error', msg: `❌ فشل معالجة: ${file.name}` }]);
      }
    }
    setIsProcessing(false);
    setProgress(100);
    setStatusMsg('اكتملت جميع العمليات');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      
      {/* 1. Madrasati Tool Instructions */}
      <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-3xl opacity-10 -mr-20 -mt-20" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-slate-900 shadow-lg">
                <ShieldCheck size={32} />
              </div>
              <div>
                <h2 className="text-3xl font-black">الربط الذكي بنظام نور</h2>
                <p className="text-emerald-400 font-bold">بواسطة "أداة مدرستي" المتطورة</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 font-black text-xs">1</div>
                <p className="text-slate-300 font-medium text-sm leading-relaxed">تأكد من تثبيت إضافة "مدرستي" على متصفح Chrome للحصول على زر تحميل Excel في نظام نور.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 font-black text-xs">2</div>
                <p className="text-slate-300 font-medium text-sm leading-relaxed">اذهب إلى: <span className="text-white font-black italic">التقارير - تقارير الدرجات - إشعار درجات أعمال السنة</span>.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 font-black text-xs">3</div>
                <p className="text-slate-300 font-medium text-sm leading-relaxed">اختر الفترة والطلاب، ثم اضغط على زر "تحميل Excel" الأخضر الذي سيظهر بفضل الأداة.</p>
              </div>
            </div>

            <div className="mt-10 flex gap-4">
              <a 
                href="https://chromewebstore.google.com/detail/maogiolhkdhjobnlobpkcpnmamnmilno" 
                target="_blank" 
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-3 transition-all active:scale-95"
              >
                تحميل أداة مدرستي <ExternalLink size={18} />
              </a>
            </div>
          </div>

          <div className="bg-white/5 rounded-[2.5rem] p-8 border border-white/10 backdrop-blur-sm">
             <div className="flex items-center gap-4 mb-6">
               <FileSpreadsheet className="text-emerald-400" />
               <h3 className="font-black text-xl">تلميح استيراد البيانات</h3>
             </div>
             <p className="text-slate-400 text-sm leading-relaxed mb-6 font-bold">
               النظام مصمم ليفهم أبعاد ومسميات ملف الإكسل المستخرج من أداة مدرستي تلقائياً. لا داعي لتغيير أسماء الأعمدة أو ترتيبها.
             </p>
             <div className="space-y-4">
               {[
                 'دعم تلقائي للفترات (P1, P2)',
                 'مطابقة ذكية لأسماء المواد الدراسية',
                 'استخراج بيانات المعلمين (إن وجدت)',
                 'تحديث تلقائي لسجلات الطلاب'
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-300">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    {item}
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
      
      {/* 2. Upload Zone */}
      <div className="bg-white p-12 rounded-[4rem] border border-slate-200 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-3 bg-emerald-600" />
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
            <div className="flex items-center gap-8">
              <div className="bg-emerald-600 p-6 rounded-[2.5rem] text-white shadow-2xl">
                <Download size={44} className="animate-bounce" />
              </div>
              <div>
                <h3 className="text-4xl font-black text-slate-800 mb-2">منطقة الاستيراد</h3>
                <p className="text-slate-500 font-bold text-xl italic">اسحب ملف الإكسل هنا أو اضغط للاختيار</p>
              </div>
            </div>
          </div>
          
          <label className={`group cursor-pointer block relative transition-all duration-700 ${isProcessing ? 'opacity-40 pointer-events-none' : 'hover:scale-[1.01]'}`}>
            <div className="border-4 border-dashed border-slate-200 group-hover:border-emerald-500 group-hover:bg-emerald-50/10 transition-all rounded-[3.5rem] p-24 text-center h-full flex flex-col justify-center items-center">
              <div className="bg-slate-50 group-hover:bg-emerald-100 w-32 h-32 rounded-[3rem] flex items-center justify-center mb-8 transition-all shadow-inner">
                {isProcessing ? <Loader2 className="text-emerald-600 animate-spin" size={64} /> : <FileUp className="text-slate-300 group-hover:text-emerald-600" size={64} />}
              </div>
              <h4 className="text-3xl font-black text-slate-700 mb-4">رفع ملف الإكسل</h4>
              <p className="text-slate-400 text-lg font-bold">يدعم تنسيقات (.xlsx, .xls) المباشرة من نظام نور</p>
              <input type="file" multiple className="hidden" onChange={handleFileUpload} accept=".xlsx,.xls" />
            </div>
          </label>

          {isProcessing && (
            <div className="mt-12 p-12 bg-emerald-50 rounded-[3rem] border border-emerald-100 animate-pulse">
               <div className="flex flex-col gap-6">
                 <div className="flex items-center justify-between text-emerald-900 font-black text-2xl">
                   <div className="flex items-center gap-4">
                     <Zap className="text-emerald-600" />
                     {statusMsg}
                   </div>
                   <span>{progress}%</span>
                 </div>
                 <div className="w-full h-5 bg-white rounded-full overflow-hidden shadow-inner">
                   <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                 </div>
               </div>
            </div>
          )}

          {log.length > 0 && (
            <div className="mt-16 bg-slate-900 rounded-[3rem] p-12 shadow-3xl">
              <div className="flex items-center gap-6 text-emerald-50 text-2xl font-black mb-10 border-b border-slate-800 pb-8">
                <Sparkles className="text-emerald-500" size={32} />
                سجل العمليات الأخير
              </div>
              <div className="h-64 overflow-y-auto space-y-4 font-mono text-sm custom-scrollbar pr-8">
                {log.map((entry, i) => (
                  <div key={i} className={`flex gap-6 items-start ${entry.type === 'success' ? 'text-emerald-400' : entry.type === 'error' ? 'text-rose-400' : 'text-slate-300'}`}>
                    <span className="text-slate-600 text-xs mt-1 shrink-0">[{new Date().toLocaleTimeString('ar-SA')}]</span>
                    <span className="font-bold">{entry.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataManagement;
