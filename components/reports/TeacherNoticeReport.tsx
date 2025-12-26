
import React from 'react';
import OfficialDocumentLayout from './OfficialDocumentLayout';
import { Teacher } from '../../types';

interface Props {
  teacher: Teacher;
  students: { id: string, name: string, score: number }[];
}

const TeacherNoticeReport: React.FC<Props> = ({ teacher, students }) => {
  return (
    <div className="page-break-after-always">
      <style>{`
        @media print {
          .page-break-after-always { page-break-after: always; }
        }
      `}</style>
      <OfficialDocumentLayout 
        title="إشعار متابعة طلاب متعثرين" 
        reportType="plan"
        studentInfo={{
          name: teacher.name,
          id: 'T-' + teacher.id.split('-').pop(),
          grade: teacher.gradeLevel,
          section: teacher.classSection,
          year: '1446'
        }}
      >
        <div className="space-y-8 py-6 px-2">
          {/* Header optimized for Black & White printing */}
          <div className="bg-white border-4 border-slate-900 p-6 rounded-2xl flex justify-between items-center shadow-none">
            <div>
              <h4 className="font-black text-xl mb-1 text-slate-900">المعلم الفاضل: {teacher.name}</h4>
              <p className="text-slate-700 text-sm font-black italic">المادة: {teacher.subject} | الصف: {teacher.gradeLevel} ({teacher.classSection})</p>
            </div>
            <div className="text-left border-2 border-slate-900 px-6 py-2 rounded-xl bg-slate-50">
               <p className="text-[10px] font-black uppercase text-slate-900">إجمالي المتعثرين</p>
               <p className="text-2xl font-black text-slate-900">{students.length} طالب</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-base font-bold text-slate-800 leading-relaxed indent-8">
              نهدف من خلال هذا الإشعار إلى اطلاعكم على قائمة الطلاب الذين أظهرت نتائجهم الأخيرة تعثراً في تحصيل مادة **({teacher.subject})**، حيث لم يحققوا درجة الاجتياز المرضية (أقل من 60 درجة). نأمل من سعادتكم تقديم الدعم اللازم وتوثيق الإجراءات العلاجية المتخذة لكل حالة.
            </p>
          </div>

          <section className="space-y-4">
            <table className="w-full border-2 border-slate-900 text-xs">
              <thead>
                <tr className="bg-slate-200 font-black border-b-2 border-slate-900">
                  <th className="border-l border-slate-800 p-3 text-center w-10 text-slate-900">#</th>
                  <th className="border-l border-slate-800 p-3 text-right text-slate-900">اسم الطالب</th>
                  <th className="border-l border-slate-800 p-3 text-center w-24 text-slate-900">الدرجة</th>
                  <th className="p-3 text-right text-slate-900">خطة التدخل المقترحة من المعلم</th>
                </tr>
              </thead>
              <tbody>
                {students.length > 0 ? students.map((s, i) => (
                  <tr key={i} className="border-b border-slate-900 h-16">
                    <td className="border-l border-slate-800 p-3 text-center font-black text-slate-900">{i + 1}</td>
                    <td className="border-l border-slate-800 p-3 font-black text-slate-900">{s.name}</td>
                    <td className="border-l border-slate-800 p-3 text-center font-black text-slate-900">{s.score}%</td>
                    <td className="p-3 text-slate-400 italic text-[10px]">
                      .........................................................................................
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="p-10 text-center text-slate-900 font-black text-sm">
                      لا يوجد طلاب متعثرين في هذا الفصل لهذه المادة. استمر في هذا الأداء المتميز!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <div className="grid grid-cols-2 gap-8 mt-12">
             <div className="p-6 border-2 border-slate-900 rounded-2xl bg-slate-50">
                <h5 className="font-black text-xs mb-4 border-b-2 border-slate-300 pb-2 text-slate-900 uppercase">توصيات إدارية للمتابعة:</h5>
                <ul className="text-[11px] space-y-2 font-bold text-slate-800 list-disc list-inside">
                  <li>تفعيل مجموعات التقوية والتعلم بالأقران.</li>
                  <li>إعادة شرح المهارات الأساسية غير المتقنة.</li>
                  <li>التواصل مع ولي الأمر لتعزيز الدور المنزلي.</li>
                </ul>
             </div>
             <div className="p-6 border-2 border-slate-900 rounded-2xl flex flex-col justify-center items-center">
                <p className="text-sm font-black text-slate-900 mb-4 underline">توقيع المعلم المستلم</p>
                <div className="w-full h-12"></div>
                <p className="text-xs text-slate-700 font-black">التاريخ: .... / .... / 1446هـ</p>
             </div>
          </div>
        </div>
      </OfficialDocumentLayout>
    </div>
  );
};

export default TeacherNoticeReport;
