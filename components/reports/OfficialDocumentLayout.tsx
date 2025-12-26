
import React from 'react';
import { OFFICIAL_LOGO_BASE64 } from '../../constants/LogoImage';

interface LayoutProps {
  title: string;
  reportType: 'plan' | 'notice';
  studentInfo: {
    name: string;
    id: string;
    grade: string;
    section: string;
    year: string;
  };
  children: React.ReactNode;
}

const OfficialDocumentLayout: React.FC<LayoutProps> = ({ title, reportType, studentInfo, children }) => {
  return (
    <div className="print-container bg-white text-slate-900 leading-relaxed text-right rtl font-['Tajawal']" dir="rtl">
      <style>{`
        @page {
          size: A4;
          margin: 20mm;
        }
        @media print {
          body { background: white !important; -webkit-print-color-adjust: exact; }
          .print-container { width: 100%; margin: 0; padding: 0; box-shadow: none; }
          .no-print { display: none !important; }
        }
        .report-table { width: 100%; border-collapse: collapse; }
        .page-header-space { height: 180px; }
        .page-footer-space { height: 140px; }
        
        .page-header { 
          position: fixed; 
          top: 0; 
          width: 100%; 
          height: 180px; 
          border-bottom: 2px solid #1e293b; 
          background: white; 
          z-index: 10;
          padding: 20px 0;
        }
        
        .page-footer { 
          position: fixed; 
          bottom: 0; 
          width: 100%; 
          height: 140px; 
          background: white; 
          z-index: 10;
          border-top: 1px solid #e2e8f0;
          padding: 20px 0;
        }
        
        .content-area { position: relative; padding: 20px 0; }
        tr { page-break-inside: avoid; }
        
        .klishe-text { font-size: 11px; font-weight: 800; line-height: 1.6; }
        .stamp-area { font-size: 12px; font-weight: 900; }
      `}</style>

      <table className="report-table">
        {/* الترويسة المتكررة في كل صفحة مطبوعة */}
        <thead>
          <tr>
            <td>
              <div className="page-header-space"></div>
              <div className="page-header flex justify-between items-start">
                <div className="klishe-text space-y-0.5">
                  <p>المملكة العربية السعودية</p>
                  <p>وزارة التعليم</p>
                  <p>إدارة التعليم بمحافظة ...........</p>
                  <p>مدرسة .........................</p>
                </div>
                
                <div className="text-center flex flex-col items-center">
                  <img src={OFFICIAL_LOGO_BASE64} alt="MOE Logo" className="h-20 object-contain mb-3" />
                  <h1 className="text-xl font-black bg-slate-100 px-6 py-1.5 rounded-lg border border-slate-300">{title}</h1>
                </div>

                <div className="klishe-text space-y-0.5 text-left" dir="ltr">
                  <p>Year: {studentInfo.year} H</p>
                  <p>Date: {new Date().toLocaleDateString('ar-SA')}</p>
                  <p>ID: {studentInfo.id}</p>
                  <p>Grade: {studentInfo.grade}</p>
                </div>
              </div>
            </td>
          </tr>
        </thead>

        {/* محتوى المستند */}
        <tbody>
          <tr>
            <td>
              <div className="content-area">
                <div className="mb-8 flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 font-bold uppercase">اسم الطالب</p>
                    <p className="text-lg font-black text-slate-800">{studentInfo.name}</p>
                  </div>
                  <div className="text-left space-y-1">
                    <p className="text-xs text-slate-400 font-bold uppercase">الفصل الدراسي</p>
                    <p className="text-lg font-black text-slate-800">{studentInfo.grade} - فصل ({studentInfo.section})</p>
                  </div>
                </div>
                {children}
              </div>
            </td>
          </tr>
        </tbody>

        {/* التذييل المتكرر في كل صفحة مطبوعة */}
        <tfoot>
          <tr>
            <td>
              <div className="page-footer-space"></div>
              <div className="page-footer flex justify-between items-start px-4">
                <div className="stamp-area">
                  <p className="mb-10">{reportType === 'plan' ? 'الموجه الطلابي:' : 'وكيل شؤون الطلاب:'}</p>
                  <p className="opacity-30">................................................</p>
                </div>
                <div className="stamp-area text-left">
                  <p className="mb-10 text-left">مدير المدرسة / الختم الرسمي:</p>
                  <p className="text-left opacity-30">................................................</p>
                </div>
              </div>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default OfficialDocumentLayout;
