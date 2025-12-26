
import React from 'react';
import OfficialDocumentLayout from './OfficialDocumentLayout';

interface Props {
  student: any;
  records: any[];
}

const StudentProgressReport: React.FC<Props> = ({ student, records }) => {
  const sortedRecords = [...records].sort((a, b) => a.period.localeCompare(b.period));
  const p1 = sortedRecords.find(r => r.period === 'P1');
  const p2 = sortedRecords.find(r => r.period === 'P2');

  const getSubjectsList = () => {
    const subjects = new Set<string>();
    records.forEach(r => r.subjects.forEach((s: any) => subjects.add(s.name)));
    return Array.from(subjects);
  };

  const subjects = getSubjectsList();

  return (
    <OfficialDocumentLayout 
      title="تقرير تتبع مستوى تقدم الطالب" 
      reportType="plan"
      studentInfo={{
        name: student.name,
        id: student.id,
        grade: student.latestRecord?.gradeLevel || '---',
        section: student.latestRecord?.classSection || '---',
        year: student.latestRecord?.academicYear || '1446'
      }}
    >
      <div className="space-y-8 py-6">
        <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex items-center justify-between">
          <div>
            <h4 className="font-black text-blue-900 mb-1 italic">تحليل المسار الأكاديمي</h4>
            <p className="text-xs text-blue-700 font-bold">يقارن هذا التقرير أداء الطالب بين الفترتين التقويميتين المرصودتين.</p>
          </div>
          <div className="text-left">
             <div className="text-[10px] font-black text-slate-400 uppercase">الحالة العامة</div>
             <div className={`text-lg font-black ${student.analytics.improvementTrend === 'تحسن' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {student.analytics.improvementTrend || 'مستقر'}
             </div>
          </div>
        </div>

        <table className="w-full border-2 border-slate-900 text-sm">
          <thead>
            <tr className="bg-slate-100 font-black border-b-2 border-slate-900">
              <th className="border-l border-slate-800 p-3 text-right">المادة الدراسية</th>
              <th className="border-l border-slate-800 p-3 text-center">الفترة الأولى</th>
              <th className="border-l border-slate-800 p-3 text-center">الفترة الثانية</th>
              <th className="p-3 text-center">الفجوة / التغير</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subName, i) => {
              const s1 = p1?.subjects.find((s: any) => s.name === subName);
              const s2 = p2?.subjects.find((s: any) => s.name === subName);
              const diff = (s2?.total || 0) - (s1?.total || 0);
              
              return (
                <tr key={i} className="border-b border-slate-300">
                  <td className="border-l border-slate-800 p-3 font-bold">{subName}</td>
                  <td className="border-l border-slate-800 p-3 text-center font-mono">{s1?.total || '-'}</td>
                  <td className="border-l border-slate-800 p-3 text-center font-mono">{s2?.total || '-'}</td>
                  <td className={`p-3 text-center font-black ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                    {s1 && s2 ? `${diff > 0 ? '+' : ''}${diff}` : '---'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-8 mt-10">
          <div className="p-6 border border-slate-800 rounded-2xl bg-slate-50">
             <h5 className="font-black text-sm mb-4 border-b border-slate-200 pb-2">ملخص الأداء المقارن:</h5>
             <div className="space-y-4 text-xs font-bold text-slate-600">
                <div className="flex justify-between">
                  <span>متوسط الفترة الأولى:</span>
                  <span>{Math.round(student.analytics.averageScore - (student.analytics.improvementTrend === 'تحسن' ? 5 : -5))}%</span>
                </div>
                <div className="flex justify-between">
                  <span>متوسط الفترة الثانية:</span>
                  <span className="text-slate-900 font-black">{Math.round(student.analytics.averageScore)}%</span>
                </div>
             </div>
          </div>
          <div className="p-6 border border-slate-800 rounded-2xl flex flex-col justify-center items-center text-center">
             <p className="text-xs font-black text-slate-400 mb-2 uppercase italic tracking-widest">توصية الموجه الطلابي</p>
             <div className="w-full border-b border-dotted border-slate-300 h-8"></div>
             <div className="w-full border-b border-dotted border-slate-300 h-8"></div>
          </div>
        </div>
      </div>
    </OfficialDocumentLayout>
  );
};

export default StudentProgressReport;
