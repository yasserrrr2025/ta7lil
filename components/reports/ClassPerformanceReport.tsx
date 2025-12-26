
import React from 'react';
import OfficialDocumentLayout from './OfficialDocumentLayout';

interface Props {
  className: string;
  section: string;
  records: any[];
  studentMap: any;
}

const ClassPerformanceReport: React.FC<Props> = ({ className, section, records, studentMap }) => {
  const sortedRecords = [...records].sort((a, b) => {
    const nameA = studentMap[a.studentId]?.name || '';
    const nameB = studentMap[b.studentId]?.name || '';
    return nameA.localeCompare(nameB);
  });

  return (
    <OfficialDocumentLayout 
      title={`كشف رصد درجات الطلاب - فصل (${section})`} 
      reportType="notice"
      studentInfo={{
        name: 'كافة طلاب الفصل',
        id: '---',
        grade: className,
        section: section,
        year: records[0]?.academicYear || '1446'
      }}
    >
      <div className="py-4">
        <table className="w-full border-2 border-slate-900 text-[10px]">
          <thead>
            <tr className="bg-slate-100 font-black border-b-2 border-slate-900">
              <th className="border-l border-slate-800 p-2 text-center w-8">#</th>
              <th className="border-l border-slate-800 p-2 text-right">اسم الطالب</th>
              <th className="border-l border-slate-800 p-2 text-center">رقم الهوية</th>
              <th className="border-l border-slate-800 p-2 text-center">المعدل</th>
              <th className="border-l border-slate-800 p-2 text-center">التقدير</th>
              <th className="p-2 text-center">أهم مواد التعثر</th>
            </tr>
          </thead>
          <tbody>
            {sortedRecords.map((r, i) => {
              const avg = r.subjects.reduce((sum: number, s: any) => sum + s.total, 0) / r.subjects.length;
              const weak = r.subjects.filter((s: any) => s.total < 50).map((s: any) => s.name).join('، ');
              
              return (
                <tr key={i} className="border-b border-slate-300 hover:bg-slate-50 transition-colors">
                  <td className="border-l border-slate-800 p-2 text-center">{i + 1}</td>
                  <td className="border-l border-slate-800 p-2 font-bold">{studentMap[r.studentId]?.name || '---'}</td>
                  <td className="border-l border-slate-800 p-2 text-center font-mono">{r.studentId}</td>
                  <td className="border-l border-slate-800 p-2 text-center font-black">{Math.round(avg)}%</td>
                  <td className="border-l border-slate-800 p-2 text-center">{avg >= 90 ? 'ممتاز' : avg >= 80 ? 'جيد جداً' : avg >= 70 ? 'جيد' : avg >= 50 ? 'مقبول' : 'ضعيف'}</td>
                  <td className="p-2 text-rose-600 font-bold truncate max-w-[150px]">{weak || '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-8 grid grid-cols-4 gap-4">
           <div className="p-4 border border-slate-200 rounded-xl text-center bg-emerald-50">
              <p className="text-[10px] font-black text-slate-400 mb-1">نسبة النجاح</p>
              <p className="text-xl font-black text-emerald-700">
                {Math.round((records.filter(r => (r.subjects.reduce((s:number, sub:any)=>s+sub.total,0)/r.subjects.length) >= 50).length / records.length) * 100)}%
              </p>
           </div>
           <div className="p-4 border border-slate-200 rounded-xl text-center bg-blue-50">
              <p className="text-[10px] font-black text-slate-400 mb-1">المعدل العام</p>
              <p className="text-xl font-black text-blue-700">
                {Math.round(records.reduce((acc, r) => acc + (r.subjects.reduce((s:number, sub:any)=>s+sub.total,0)/r.subjects.length), 0) / records.length)}%
              </p>
           </div>
           <div className="p-4 border border-slate-200 rounded-xl text-center">
              <p className="text-[10px] font-black text-slate-400 mb-1">عدد الطلاب</p>
              <p className="text-xl font-black text-slate-800">{records.length}</p>
           </div>
           <div className="p-4 border border-slate-200 rounded-xl text-center bg-rose-50">
              <p className="text-[10px] font-black text-slate-400 mb-1">طلاب بحاجة لدعم</p>
              <p className="text-xl font-black text-rose-700">{records.filter(r => (r.subjects.reduce((s:number, sub:any)=>s+sub.total,0)/r.subjects.length) < 60).length}</p>
           </div>
        </div>
      </div>
    </OfficialDocumentLayout>
  );
};

export default ClassPerformanceReport;
