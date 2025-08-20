
import React, { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { OrderCreationWizard } from '@/components/dashboard/order-creation/OrderCreationWizard';
import { HomeTab } from './tabs/HomeTab';
import { PendingOrdersTab } from './tabs/PendingOrdersTab';
import { CompletedOrdersTab } from './tabs/CompletedOrdersTab';
import { BottomNavigation, NavigationTab } from '@/components/dashboard/employee/BottomNavigation';
import { EmployeeSettingsScreen } from './EmployeeSettingsScreen';

const EmployeeDashboard = () => {
  console.log('EmployeeDashboard: Starting render');
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [showOrderWizard, setShowOrderWizard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  console.log('EmployeeDashboard: State initialized', { 
    profile: profile?.first_name, 
    activeTab, 
    showSettings,
    showOrderWizard 
  });

  // If settings screen is shown, render it instead of the main dashboard
  if (showSettings) {
    console.log('EmployeeDashboard: Rendering settings screen');
    return (
      <EmployeeSettingsScreen onBack={() => setShowSettings(false)} />
    );
  }

  const renderContent = () => {
    console.log('EmployeeDashboard: Rendering content for tab:', activeTab);
    try {
      switch (activeTab) {
        case 'home':
          return (
            <HomeTab
              firstName={profile?.first_name}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onSettingsClick={() => setShowSettings(true)}
            />
          );
        case 'pending':
          return <PendingOrdersTab />;
        case 'completed':
          return <CompletedOrdersTab />;
        default:
          console.log('EmployeeDashboard: Default case, rendering home tab');
          return (
            <HomeTab
              firstName={profile?.first_name}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onSettingsClick={() => setShowSettings(true)}
            />
          );
      }
    } catch (error) {
      console.error('EmployeeDashboard: Error rendering content:', error);
      return (
        <div className="p-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
            <p className="text-gray-600">Please try refreshing the page.</p>
          </div>
        </div>
      );
    }
  };

  console.log('EmployeeDashboard: About to render main dashboard');

  return (
    <div className="min-h-screen bg-white pb-24">
      {renderContent()}

      {/* Floating Action Button */}
      <FloatingActionButton onClick={() => setShowOrderWizard(true)} />

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Order Creation Wizard */}
      <OrderCreationWizard
        open={showOrderWizard}
        onClose={() => setShowOrderWizard(false)}
      />
    </div>
  );
};

export default EmployeeDashboard;
