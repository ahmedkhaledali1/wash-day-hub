
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

type CompanyOwnerView = 'dashboard' | 'customers' | 'orders' | 'financial' | 'marketing' | 'settings';

interface DashboardHeaderProps {
  currentView: CompanyOwnerView;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ currentView }) => {
  const { profile, signOut } = useAuth();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-red-500';
      case 'company_admin':
        return 'bg-blue-500';
      case 'employee':
        return 'bg-green-500';
      case 'customer':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRoleTitle = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Super Admin';
      case 'company_admin':
        return 'Company Admin';
      case 'employee':
        return 'Employee';
      case 'customer':
        return 'Customer';
      default:
        return 'User';
    }
  };

  const getViewTitle = (view: CompanyOwnerView) => {
    const titles = {
      dashboard: 'Company Dashboard',
      customers: 'Customer Management',
      orders: 'Order Management',
      financial: 'Financial Management',
      marketing: 'Marketing & Promotions',
      settings: 'Settings'
    };
    return titles[view];
  };

  const handleSignOut = async () => {
    console.log('DashboardHeader: Enhanced sign out initiated');
    try {
      await signOut();
    } catch (error) {
      console.error('DashboardHeader: Error during sign out:', error);
      // Force redirect as fallback
      window.location.href = '/auth';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-semibold text-gray-900">
          {getViewTitle(currentView)}
        </h1>
        {profile && (
          <Badge className={`${getRoleColor(profile.role)} text-white text-xs`}>
            {getRoleTitle(profile.role)}
          </Badge>
        )}
      </div>
      <div className="flex items-center space-x-4">
        {profile && (
          <span className="text-sm text-gray-600">
            {profile.first_name} {profile.last_name}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={handleSignOut} className="flex items-center space-x-2">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </div>
    </header>
  );
};
