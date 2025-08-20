
import React from 'react';
import { Plus } from 'lucide-react';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { OrderCreationWizard } from '@/components/dashboard/order-creation/OrderCreationWizard';
import { DashboardSidebar } from './components/DashboardSidebar';
import { DashboardHeader } from './components/DashboardHeader';
import { DashboardContent } from './components/DashboardContent';
import { useDashboardState } from './hooks/useDashboardState';
import CustomerManagement from './CustomerManagement';
import OrderManagement from './OrderManagement';
import FinancialManagement from './FinancialManagement';
import MarketingPromotions from './MarketingPromotions';
import CompanySettings from './CompanySettings';

const CompanyOwnerDashboard = () => {
  const {
    currentView,
    setCurrentView,
    showOrderWizard,
    setShowOrderWizard,
    sidebarOpen,
    setSidebarOpen
  } = useDashboardState();

  const renderMainContent = () => {
    switch (currentView) {
      case 'customers':
        return <CustomerManagement onBack={() => setCurrentView('dashboard')} />;
      case 'orders':
        return <OrderManagement onBack={() => setCurrentView('dashboard')} />;
      case 'financial':
        return <FinancialManagement onBack={() => setCurrentView('dashboard')} />;
      case 'marketing':
        return <MarketingPromotions onBack={() => setCurrentView('dashboard')} />;
      case 'settings':
        return <CompanySettings onBack={() => setCurrentView('dashboard')} />;
      default:
        return <DashboardContent setCurrentView={setCurrentView} />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      <DashboardSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <div className="flex-1 flex flex-col min-w-0 pl-4">
        <DashboardHeader currentView={currentView} />

        <main className="flex-1 overflow-auto">
          {renderMainContent()}
        </main>

        <FloatingActionButton 
          onClick={() => setShowOrderWizard(true)}
          icon={<Plus className="h-6 w-6" />}
          label="Create Order"
        />

        <OrderCreationWizard
          open={showOrderWizard}
          onClose={() => setShowOrderWizard(false)}
        />
      </div>
    </div>
  );
};

export default CompanyOwnerDashboard;
