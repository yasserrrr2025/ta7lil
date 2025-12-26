
import React from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import DataManagement from './pages/DataManagement';
import SubjectIntelligence from './pages/SubjectIntelligence';
import RiskCenter from './pages/RiskCenter';
import PeriodComparison from './pages/PeriodComparison';
import ReportsPage from './pages/ReportsPage';
import TeachersPage from './pages/TeachersPage';
import TeacherComparisonPage from './pages/TeacherComparisonPage';
import { AppState } from './types';
import { storage } from './services/storage';

const App: React.FC = () => {
  const [activePath, setActivePath] = React.useState('dashboard');
  const [data, setData] = React.useState<AppState>(storage.load());
  const [selectedStudentId, setSelectedStudentId] = React.useState<string | null>(null);

  // Sync state to storage
  const updateData = (newState: AppState) => {
    setData(newState);
    storage.save(newState);
  };

  const handleNavigate = (path: string) => {
    setActivePath(path);
    setSelectedStudentId(null);
  };

  const handleViewProfile = (id: string) => {
    setSelectedStudentId(id);
    setActivePath('student-profile');
  };

  const renderPage = () => {
    switch (activePath) {
      case 'dashboard':
        return <Dashboard data={data} />;
      case 'students':
        return <StudentList data={data} onViewProfile={handleViewProfile} />;
      case 'teachers':
        return <TeachersPage data={data} onUpdate={updateData} />;
      case 'teacher-comparison':
        return <TeacherComparisonPage data={data} />;
      case 'subjects':
        return <SubjectIntelligence data={data} />;
      case 'risk':
        return <RiskCenter data={data} />;
      case 'comparison':
        return <PeriodComparison data={data} />;
      case 'reports':
        return <ReportsPage data={data} />;
      case 'settings':
        return <DataManagement data={data} onUpdate={updateData} />;
      case 'student-profile':
        return (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
             <h3 className="text-2xl font-bold mb-4">الملف الشخصي للطالب: {data.students[selectedStudentId!]?.name}</h3>
             <p className="text-slate-500">جاري تطوير العرض التفصيلي لملف الطالب 360 درجة...</p>
             <button onClick={() => setActivePath('students')} className="mt-6 text-emerald-600 font-bold">عودة للقائمة</button>
          </div>
        );
      default:
        return (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800">قيد التطوير</h3>
            <p className="text-slate-400 mt-2">هذه الصفحة ستكون متاحة في النسخة القادمة.</p>
          </div>
        );
    }
  };

  return (
    <Layout activePath={activePath} onNavigate={handleNavigate} data={data}>
      {renderPage()}
    </Layout>
  );
};

export default App;
