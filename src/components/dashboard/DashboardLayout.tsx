
import React from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogOut, Building2, Users, Package } from 'lucide-react';

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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

  // For employees, don't show the header - they have their own mobile interface
  if (profile?.role === 'employee') {
    return <>{children}</>;
  }

  // For company admins, don't show the header - they have their own dashboard with header
  if (profile?.role === 'company_admin') {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    console.log('DashboardLayout: Sign out button clicked');
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Laundry Service Platform</h1>
              {profile && (
                <Badge className={`${getRoleColor(profile.role)} text-white`}>
                  {getRoleTitle(profile.role)}
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-4">
              {profile && (
                <span className="text-sm text-gray-600">
                  Welcome, {profile.first_name} {profile.last_name}
                </span>
              )}
              <Button variant="outline" onClick={handleSignOut} className="flex items-center space-x-2">
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
