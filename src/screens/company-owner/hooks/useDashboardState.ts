
import { useState } from 'react';

export type CompanyOwnerView = 'dashboard' | 'customers' | 'orders' | 'financial' | 'marketing' | 'settings';

export const useDashboardState = () => {
  const [currentView, setCurrentView] = useState<CompanyOwnerView>('dashboard');
  const [showOrderWizard, setShowOrderWizard] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return {
    currentView,
    setCurrentView,
    showOrderWizard,
    setShowOrderWizard,
    sidebarOpen,
    setSidebarOpen
  };
};
