import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EpmsDataProvider } from './context/EpmsDataContext';
import { NavSection } from './types/epms';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { DashboardPage } from './pages/DashboardPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { CriteriaPage, DepartmentsPage, RolesPermissionsPage, SystemUsersPage } from './pages/OrganizationPages';
import { DailyEvaluationsPage } from './pages/DailyEvaluationsPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { ReportsPage } from './pages/ReportsPage';
import { NotificationsPage, SettingsPage } from './pages/NotificationsAndSettingsPages';
import { ResetPinPage } from './pages/ResetPinPage';
import { SystemUserDto } from './types/epms';
import { LoginPage } from './pages/LoginPage';

const AppShell: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetPinUser, setResetPinUser] = useState<Pick<SystemUserDto, 'id' | 'username' | 'fullName'> | null>(null);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderPage = () => {
    const sectionModules: Record<NavSection, string> = {
      dashboard: 'dashboard', employees: 'employees', departments: 'departments',
      positions: 'rolesPermissions', users: 'users', resetPin: 'users', criteria: 'criteria',
      evaluations: 'evaluations', approvals: 'approvals', reports: 'reports',
      notifications: 'notifications', settings: 'settings',
    };
    const accessLevel = user?.permissions?.[sectionModules[activeSection]];
    if (!accessLevel || accessLevel === 'No Access') {
      return <div className="card-surface p-6 text-sm text-[#576f5c]">Your role does not have permission to access this module.</div>;
    }
    switch (activeSection) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActiveSection} />;
      case 'employees':
        return <EmployeesPage globalSearch="" />;
      case 'departments':
        return <DepartmentsPage />;
      case 'positions':
        return <RolesPermissionsPage />;
      case 'users':
        return <SystemUsersPage onResetPin={(user) => { setResetPinUser(user); setActiveSection('resetPin'); }} />;
      case 'resetPin':
        return <ResetPinPage user={resetPinUser} onBack={() => setActiveSection('users')} />;
      case 'criteria':
        return <CriteriaPage />;
      case 'evaluations':
        return <DailyEvaluationsPage globalSearch="" />;
      case 'approvals':
        return <ApprovalsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f3f6f2] text-[#17271b]">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          onNavigate={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 px-4 sm:px-7 pt-5 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <EpmsDataProvider>
        <AppShell />
      </EpmsDataProvider>
    </AuthProvider>
  );
}

export default App;
