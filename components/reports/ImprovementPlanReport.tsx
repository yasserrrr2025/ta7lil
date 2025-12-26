
import React from 'react';
import OfficialDocumentLayout from './OfficialDocumentLayout';

interface Props {
  student: any;
  weakSubjects: any[];
}

const ImprovementPlanReport: React.FC<Props> = ({ student, weakSubjects }) => {
  return (
    <OfficialDocumentLayout 
      title="خطة تحسين المستوى الأكاديمي" 
      reportType="plan"
      studentInfo={{
        name: student.name,
        id: student.id,
        grade: student.latestRecord?.gradeLevel || '---',
        section: student.latestRecord?.classSection || '---',
        year: student.latestRecord?.academicYear || '1446'
      }}
    >
      <div className="space-y-8 py-4">
        <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
          <p className="text-sm font-bold leading-relaxed text-emerald-900">
            بناءً على نتائج التقويم المستمر، تم اعتماد هذه الخطة العلاجية لرفع كفاءة التحصيل العلمي للطالب في المواد الموضحة، ونأمل من ولي الأمر المتابعة المستمرة مع المدرسة لضمان تحقيق الأهداف المنشودة.
          </p>
        </div>

        <section className="space-y-4">
          <h3 className="font-black text-slate-800 border-r-4 border-emerald-600 pr-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-emerald-600 text-white rounded-md flex items-center justify-center text-xs">1</span>
            المواد الدراسية المستهدفة
          </h3>
          <table className="w-full border-2 border-slate-800 text-sm">
            <thead>
              <tr className="bg-slate-100 font-black border-b-2 border-slate-800">
                <th className="border-l border-slate-800 p-3 text-right">المادة</th>
                <th className="border-l border-slate-800 p-3 text-center w-32">الدرجة</th>
                <th className="p-3 text-right">مكامن الضعف المرصودة</th>
              </tr>
            </thead>
            <tbody>
              {weakSubjects.length > 0 ? weakSubjects.map((sub, i) => (
                <tr key={i} className="border-b border-slate-300">
                  <td className="border-l border-slate-800 p-3 font-bold">{sub.name}</td>
                  <td className="border-l border-slate-800 p-3 text-center font-black text-rose-600">{sub.total}%</td>
                  <td className="p-3 text-slate-600 text-xs font-medium">عدم إتقان المهارات الأساسية، ضعف في التفاعل الصفي والواجبات.</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-slate-400 font-bold">لا توجد مواد متعثرة مرصودة حالياً.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="space-y-4">
          <h3 className="font-black text-slate-800 border-r-4 border-emerald-600 pr-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-emerald-600 text-white rounded-md flex items-center justify-center text-xs">2</span>
            مسارات التدخل العلاجي المقترحة
          </h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="border border-slate-800 p-5 rounded-lg space-y-3 bg-slate-50/30">
              <p className="font-black text-sm text-slate-900 border-b border-slate-200 pb-2">التزامات المدرسة:</p>
              <ul className="text-xs space-y-2 font-medium list-disc list-inside">
                <li>إلحاق الطالب ببرنامج التقوية المسائي/الصباحي.</li>
                <li>تزويد الطالب بأوراق عمل تفاعلية مركزة.</li>
                <li>المتابعة الدورية من قبل معلم المادة.</li>
              </ul>
            </div>
            <div className="border border-slate-800 p-5 rounded-lg space-y-3 bg-slate-50/30">
              <p className="font-black text-sm text-slate-900 border-b border-slate-200 pb-2">التزامات الأسرة:</p>
              <ul className="text-xs space-y-2 font-medium list-disc list-inside">
                <li>متابعة حل الواجبات اليومية عبر المنصة.</li>
                <li>التواصل الأسبوعي مع الموجه الطلابي.</li>
                <li>تخصيص وقت محدد للمذاكرة المنزلية المركزة.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </OfficialDocumentLayout>
  );
};

export default ImprovementPlanReport;
