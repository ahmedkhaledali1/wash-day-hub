
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Users, UserPlus, Settings, UserCog, Database, Crown, Zap } from 'lucide-react';
import UnifiedManagementDashboard from './UnifiedManagementDashboard';

type SuperAdminView = 'dashboard' | 'unified-management';

const SuperAdminDashboard = () => {
  const [currentView, setCurrentView] = useState<SuperAdminView>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'unified-management':
        return <UnifiedManagementDashboard onBack={() => setCurrentView('dashboard')} />;
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
              <p className="text-gray-600">Comprehensive system management and administration</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card 
                className="cursor-pointer hover:shadow-lg transition-shadow border-2 border-blue-200" 
                onClick={() => setCurrentView('unified-management')}
              >
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-blue-600" />
                    <span>Unified Management</span>
                  </CardTitle>
                  <CardDescription>Complete company, subscription, and system management</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Building2 className="h-4 w-4" />
                      <span>Company Management</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Crown className="h-4 w-4" />
                      <span>Subscription Management</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Settings className="h-4 w-4" />
                      <span>System Administration</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4">
                    Access Unified Dashboard
                  </Button>
                </CardContent>
              </Card>

              <Card className="opacity-60">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Database className="h-5 w-5" />
                    <span>System Analytics</span>
                  </CardTitle>
                  <CardDescription>Comprehensive system analytics and reporting</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" disabled>
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              <Card className="opacity-60">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>System Settings</span>
                  </CardTitle>
                  <CardDescription>Global system configuration and settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" disabled>
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Frequently used administrative actions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col"
                    onClick={() => setCurrentView('unified-management')}
                  >
                    <Building2 className="h-6 w-6 mb-2" />
                    <span>Create Company</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col"
                    onClick={() => setCurrentView('unified-management')}
                  >
                    <Crown className="h-6 w-6 mb-2" />
                    <span>Manage Subscriptions</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col"
                    onClick={() => setCurrentView('unified-management')}
                  >
                    <UserPlus className="h-6 w-6 mb-2" />
                    <span>Create Owner</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return <div className="space-y-6">{renderView()}</div>;
};

export default SuperAdminDashboard;
