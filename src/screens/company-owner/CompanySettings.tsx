
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User, Building2, CreditCard, Users, Settings, Layers, Zap, Crown } from 'lucide-react';
import MyProfileSection from './settings/MyProfileSection';
import BusinessProfileSection from './settings/BusinessProfileSection';
import PaymentMethodsSection from './settings/PaymentMethodsSection';
import IntegrationsSection from './settings/IntegrationsSection';
import ServiceManagementSection from './settings/ServiceManagementSection';
import EmployeeManagementSection from './settings/EmployeeManagementSection';
import EmployeeStatusManagementSection from './settings/EmployeeStatusManagementSection';
import SubscriptionManagementSection from './settings/SubscriptionManagementSection';

interface CompanySettingsProps {
  onBack: () => void;
}

type SettingsSection = 'profile' | 'business' | 'payments' | 'integrations' | 'services' | 'employees' | 'status-management' | 'subscription';

const settingsItems = [
  {
    id: 'profile' as SettingsSection,
    title: 'My Profile',
    icon: User,
    description: 'Personal information and password'
  },
  {
    id: 'business' as SettingsSection,
    title: 'Business Profile',
    icon: Building2,
    description: 'Shop details and contact info'
  },
  {
    id: 'services' as SettingsSection,
    title: 'Service Management',
    icon: Settings,
    description: 'Manage services and pricing'
  },
  {
    id: 'employees' as SettingsSection,
    title: 'Employee Management',
    icon: Users,
    description: 'Manage employees and permissions'
  },
  {
    id: 'status-management' as SettingsSection,
    title: 'Employee Status Management',
    icon: Layers,
    description: 'Manage order statuses and sub-statuses'
  },
  {
    id: 'payments' as SettingsSection,
    title: 'Payment Methods',
    icon: CreditCard,
    description: 'Manage payment options'
  },
  {
    id: 'integrations' as SettingsSection,
    title: 'Integrations',
    icon: Zap,
    description: 'Connect with WhatsApp and other services'
  },
  {
    id: 'subscription' as SettingsSection,
    title: 'Subscription',
    icon: Crown,
    description: 'Manage your subscription and billing'
  }
];

const CompanySettings: React.FC<CompanySettingsProps> = ({ onBack }) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return <MyProfileSection />;
      case 'business':
        return <BusinessProfileSection />;
      case 'services':
        return <ServiceManagementSection />;
      case 'employees':
        return <EmployeeManagementSection />;
      case 'status-management':
        return <EmployeeStatusManagementSection />;
      case 'payments':
        return <PaymentMethodsSection />;
      case 'integrations':
        return <IntegrationsSection />;
      case 'subscription':
        return <SubscriptionManagementSection />;
      default:
        return <MyProfileSection />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Settings Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 bg-white">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
            <p className="text-xs text-gray-500">Manage your preferences</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onBack} 
            className="h-8 w-8 p-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Navigation */}
        <div className="flex-1 py-4 overflow-y-auto">
          <nav className="space-y-1 px-3">
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center px-4 py-4 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700 shadow-sm' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="mr-4 h-5 w-5 flex-shrink-0" />
                  <div className="text-left flex-1">
                    <div className="font-medium leading-tight">{item.title}</div>
                    <div className={`text-xs mt-1 leading-tight ${
                      isActive ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pl-4">
        {/* Content Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center px-8">
          <h1 className="text-xl font-semibold text-gray-900">
            {settingsItems.find(item => item.id === activeSection)?.title}
          </h1>
        </div>

        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="p-8">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CompanySettings;
