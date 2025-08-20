
import React from 'react';
import { AnalyticsDashboard } from './analytics/AnalyticsDashboard';

type CompanyOwnerView = 'dashboard' | 'customers' | 'orders' | 'financial' | 'marketing' | 'settings';

interface DashboardContentProps {
  setCurrentView: (view: CompanyOwnerView) => void;
}

export const DashboardContent: React.FC<DashboardContentProps> = ({ setCurrentView }) => {
  return <AnalyticsDashboard setCurrentView={setCurrentView} />;
};
