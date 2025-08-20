
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';
import EmployeeStats from '../components/EmployeeStats';
import UserManagementTabs from '../components/UserManagementTabs';

type Profile = Database['public']['Tables']['profiles']['Row'];

const EmployeeManagementSection: React.FC = () => {
  const { profile } = useAuth();
  const [employees, setEmployees] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      fetchCompanyEmployees();
    }
  }, [profile]);

  const fetchCompanyEmployees = async () => {
    if (!profile?.company_id) return;

    try {
      console.log('Fetching employees for company:', profile.company_id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('company_id', profile.company_id)
        .in('role', ['company_admin', 'employee'])
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching company employees:', error);
        throw error;
      }

      console.log('Company employees fetched:', data);
      setEmployees(data || []);
    } catch (error: any) {
      console.error('Error fetching company employees:', error);
      toast({
        title: "Error",
        description: "Failed to load company employees",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            <span className="ml-2">Loading employees...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Employee Management</h2>
        <p className="text-gray-600">Manage employees and their permissions within your company</p>
      </div>

      <EmployeeStats employees={employees} />
      <UserManagementTabs employees={employees} />
    </div>
  );
};

export default EmployeeManagementSection;
