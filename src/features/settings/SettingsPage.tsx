
import React, { useState } from 'react';
import { Settings, Building, Palette, Database, ShieldCheck, Bell, Banknote, Users } from 'lucide-react';
import CompanyProfile from './components/CompanyProfile';
import FinancialSettings from './components/financial/FinancialSettings';
import SecuritySettings from './components/security/SecuritySettings';
import PermissionsManager from './components/security/PermissionsManager';
import TeamManager from './components/security/TeamManager';
import NotificationSettings from './components/notifications/NotificationSettings';
import AppearancePage from '../appearance/AppearancePage';
import BackupPage from './components/backup/BackupPage';
import { SettingsSection } from './types';
import MicroHeader from '../../ui/base/MicroHeader';
import { useTranslation } from '../../lib/hooks/useTranslation';

const SettingsPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('company');
  const { t } = useTranslation();

  const menuItems: { id: SettingsSection; label: string; icon: any; }[] = [
    { id: 'company', label: t('company_profile'), icon: Building },
    { id: 'financial', label: t('financial_settings'), icon: Banknote },
    { id: 'team', label: 'فريق العمل', icon: Users },
    { id: 'security', label: t('security_settings'), icon: ShieldCheck },
    { id: 'appearance', label: t('appearance_settings'), icon: Palette },
    { id: 'backup', label: t('backup_settings'), icon: Database },
    { id: 'notifications', label: t('notifications_settings'), icon: Bell },
  ];

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'company': return <CompanyProfile />;
      case 'financial': return <FinancialSettings />;
      case 'appearance': return <AppearancePage />;
      case 'backup': return <BackupPage />;
      case 'team': return <TeamManager />;
      case 'security': 
        return (
          <div className="space-y-8">
            <SecuritySettings />
            <div className="px-4">
               <PermissionsManager />
            </div>
          </div>
        );
      case 'notifications': return <NotificationSettings />;
      default: return <CompanyProfile />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-slate-950 overflow-hidden font-cairo">
      <MicroHeader
        title={t('system_settings')}
        icon={Settings}
        tabs={menuItems}
        activeTab={activeSection}
        onTabChange={(id) => setActiveSection(id as SettingsSection)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar bg-white/30 dark:bg-slate-950/30">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500 pb-20 lg:pb-8">
          {renderActiveSection()}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
