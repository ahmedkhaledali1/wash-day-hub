
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Building2, Crown, Settings, Database, Users, UserPlus } from 'lucide-react';
import CompanySubscriptionManager from './components/CompanySubscriptionManager';
import SubscriptionPlanEditor from './components/SubscriptionPlanEditor';
import CreateCompanyScreen from './CreateCompanyScreen';
import CreateOwnerScreen from './CreateOwnerScreen';
import UserRoleManagement from './UserRoleManagement';
import SeedDataManagement from './SeedDataManagement';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
  display_order: number;
  max_orders?: number;
  max_customers?: number;
}

interface UnifiedManagementDashboardProps {
  onBack: () => void;
}

const UnifiedManagementDashboard = ({ onBack }: UnifiedManagementDashboardProps) => {
  const [activeTab, setActiveTab] = useState('companies');
  const [currentView, setCurrentView] = useState<'main' | 'create-company' | 'create-owner' | 'user-roles' | 'seed-data'>('main');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;

      const formattedPlans = data.map(plan => ({
        ...plan,
        features: Array.isArray(plan.features) ? plan.features as string[] : []
      }));

      setPlans(formattedPlans);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription plans",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'create-company':
        return (
          <CreateCompanyScreen
            onBack={() => setCurrentView('main')}
            onSuccess={() => setCurrentView('main')}
          />
        );
      case 'create-owner':
        return <CreateOwnerScreen onBack={() => setCurrentView('main')} />;
      case 'user-roles':
        return <UserRoleManagement onBack={() => setCurrentView('main')} />;
      case 'seed-data':
        return <SeedDataManagement onBack={() => setCurrentView('main')} />;
      default:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={onBack}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
                <div>
                  <h1 className="text-2xl font-bold">Unified Management</h1>
                  <p className="text-gray-600">Manage companies, subscriptions, and system settings</p>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="companies">Companies & Subscriptions</TabsTrigger>
                <TabsTrigger value="plans">Subscription Plans</TabsTrigger>
                <TabsTrigger value="management">System Management</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="companies">
                <CompanySubscriptionManager />
              </TabsContent>

              <TabsContent value="plans">
                <SubscriptionPlanEditor 
                  plans={plans} 
                  onRefresh={fetchPlans}
                  isLoading={isLoading}
                />
              </TabsContent>

              <TabsContent value="management">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('create-company')}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Building2 className="h-5 w-5" />
                        <span>Create Company</span>
                      </CardTitle>
                      <CardDescription>Set up a new laundry company</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">
                        Create New Company
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('create-owner')}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <UserPlus className="h-5 w-5" />
                        <span>Create Owner</span>
                      </CardTitle>
                      <CardDescription>Create new company owner accounts</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">
                        Create Owner
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('user-roles')}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Users className="h-5 w-5" />
                        <span>User Management</span>
                      </CardTitle>
                      <CardDescription>Manage user roles and permissions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="outline" className="w-full">
                        Manage Users
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('seed-data')}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Database className="h-5 w-5" />
                        <span>Seed Data</span>
                      </CardTitle>
                      <CardDescription>Manage master service data</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="outline" className="w-full">
                        Manage Data
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="analytics">
                <Card>
                  <CardHeader>
                    <CardTitle>Analytics Dashboard</CardTitle>
                    <CardDescription>System-wide analytics and reporting</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12">
                      <p className="text-gray-600">Analytics dashboard coming soon...</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        );
    }
  };

  return <div className="space-y-6">{renderView()}</div>;
};

export default UnifiedManagementDashboard;
