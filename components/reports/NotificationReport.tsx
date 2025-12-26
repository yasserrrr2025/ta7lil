
import React from 'react';
import OfficialDocumentLayout from './OfficialDocumentLayout';

interface Props {
  student: any;
  riskReasons: string[];
}

const NotificationReport: React.FC<Props> = ({ student, riskReasons }) => {
  return (
    <OfficialDocumentLayout 
      title="إشعار تدني مستوى دراسي" 
      reportType="notice"
      studentInfo={{
        name: student.name,
        id: student.id,
        grade: student.latestRecord?.gradeLevel || '---',
        section: student.latestRecord?.classSection || '---',
        year: student.latestRecord?.academicYear || '1446'
      }}
    >
      <div className="py-12 px-6">
        <h2 className="text-xl font-black mb-10 text-center underline decoration-2 underline-offset-8">سعادة ولي أمر الطالب المحترم،،</h2>
        
        <p className="text-lg mb-12 leading-loose text-slate-800 font-medium indent-8">
          السلام عليكم ورحمة الله وبركاته، نحيط سعادتكم علماً بأن الطالب المذكور أعلاه قد أظهر تراجعاً ملحوظاً في مستواه الدراسي والتحصيلي خلال الفترة التقويمية الماضية. وحرصاً من إدارة المدرسة على مصلحة الطالب ومستقبله التعليمي، تم إصدار هذا الإشعار للتعاون سوياً في معالجة أسباب هذا التراجع.
        </p>

        <div className="bg-rose-50 p-8 rounded-2xl border-2 border-rose-100 mb-12">
          <h3 className="font-black text-rose-700 mb-5 flex items-center gap-3 text-lg">
             <span className="w-8 h-8 bg-rose-600 text-white rounded-full flex items-center justify-center text-sm italic">!</span>
             ملاحظات التدني المرصودة:
          </h3>
          <ul className="space-y-4 font-bold text-slate-700">
            {riskReasons.length > 0 ? riskReasons.map((reason, i) => (
              <li key={i} className="flex items-center gap-4 text-sm bg-white p-3 rounded-xl border border-rose-200">
                <span className="w-2 h-2 bg-rose-600 rounded-full shrink-0"></span>
                {reason}
              </li>
            )) : (
              <li className="text-slate-400 italic">لم يتم رصد أسباب محددة تلقائياً.</li>
            )}
          </ul>
        </div>

        <div className="text-center font-black p-8 border-2 border-slate-800 rounded-2xl text-lg bg-slate-50">
           نأمل منكم التكرم بمراجعة المدرسة في أقرب وقت لمناقشة وضع الطالب الأكاديمي مع الموجه الطلابي.
        </div>
      </div>
    </OfficialDocumentLayout>
  );
};

export default NotificationReport;
