import React from 'react';
import { Layout } from './components/Layout';
import { CrmProvider, useCrm } from './context/CrmContext';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ClientsPage } from './pages/ClientsPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MyTargetsPage } from './pages/MyTargetsPage';
import { PartnerPortalPage } from './pages/PartnerPortalPage';
import { PartnersPage } from './pages/PartnersPage';
import { ProspectsPage } from './pages/ProspectsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffManagementPage } from './pages/StaffManagementPage';
import { TeamPerformancePage } from './pages/TeamPerformancePage';

const PortalRouter: React.FC = () => {
  const { activePage, canAccessPage, currentRole, isLoggedOut } = useCrm();

  if (isLoggedOut) {
    return <LoginPage />;
  }

  const fallbackPage = currentRole === 'Partner' ? 'partner-portal' : 'dashboard';
  const resolvedPage = canAccessPage(activePage) ? activePage : fallbackPage;

  return (
    <Layout>
      {resolvedPage === 'dashboard' && <DashboardPage />}
      {resolvedPage === 'my-targets' && <MyTargetsPage />}
      {resolvedPage === 'clients' && <ClientsPage />}
      {resolvedPage === 'prospects' && <ProspectsPage />}
      {resolvedPage === 'activities' && <ActivitiesPage />}
      {resolvedPage === 'partners' && <PartnersPage />}
      {resolvedPage === 'partner-portal' && <PartnerPortalPage />}
      {resolvedPage === 'team-performance' && <TeamPerformancePage />}
      {resolvedPage === 'staff-management' && <StaffManagementPage />}
      {resolvedPage === 'settings' && <SettingsPage />}
    </Layout>
  );
};

export default function App() {
  return (
    <CrmProvider>
      <PortalRouter />
    </CrmProvider>
  );
}
