
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { History } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import StatusList from '../components/status-management/StatusList';
import SubStatusManager from '../components/status-management/SubStatusManager';
import StatusHistoryLog from '../components/status-management/StatusHistoryLog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];
type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

const EmployeeStatusManagementSection: React.FC = () => {
  const { profile } = useAuth();
  const [statuses, setStatuses] = useState<OrderStatus[]>([]);
  const [subStatuses, setSubStatuses] = useState<OrderSubStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('statuses');

  useEffect(() => {
    if (profile?.company_id) {
      fetchStatuses();
      fetchSubStatuses();
    }
  }, [profile]);

  const fetchStatuses = async () => {
    if (!profile?.company_id) return;

    try {
      const { data, error } = await supabase
        .from('order_statuses')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setStatuses(data || []);
    } catch (error: any) {
      console.error('Error fetching statuses:', error);
      toast({
        title: "Error",
        description: "Failed to load statuses",
        variant: "destructive",
      });
    }
  };

  const fetchSubStatuses = async () => {
    if (!profile?.company_id) return;

    try {
      const { data, error } = await supabase
        .from('order_sub_statuses')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('category', { ascending: true })
        .order('display_order', { ascending: true });

      if (error) throw error;
      setSubStatuses(data || []);
    } catch (error: any) {
      console.error('Error fetching sub-statuses:', error);
      toast({
        title: "Error",
        description: "Failed to load sub-statuses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = () => {
    fetchStatuses();
  };

  const handleSubStatusUpdate = () => {
    fetchSubStatuses();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            <span className="ml-2">Loading status management...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Employee Status Management</h2>
        <p className="text-gray-600">
          Manage the statuses and sub-statuses that employees can assign to orders
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="statuses">Main Statuses</TabsTrigger>
          <TabsTrigger value="substatus">Sub-Statuses</TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Status History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="statuses" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                Main Order Statuses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StatusList 
                statuses={statuses} 
                onUpdate={handleStatusUpdate}
                companyId={profile?.company_id || ''}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="substatus" className="space-y-6">
          <SubStatusManager 
            subStatuses={subStatuses}
            onUpdate={handleSubStatusUpdate}
            companyId={profile?.company_id || ''}
          />
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <StatusHistoryLog companyId={profile?.company_id || ''} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeStatusManagementSection;
