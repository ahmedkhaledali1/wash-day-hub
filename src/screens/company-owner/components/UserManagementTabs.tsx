
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CreateEmployeeForm from '@/components/dashboard/CreateEmployeeForm';
import EmployeeTable from './EmployeeTable';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface UserManagementTabsProps {
  employees: Profile[];
}

const UserManagementTabs = ({ employees }: UserManagementTabsProps) => {
  return (
    <Tabs defaultValue="employees" className="space-y-4">
      <TabsList>
        <TabsTrigger value="employees">Employees</TabsTrigger>
        <TabsTrigger value="create">Create Employee</TabsTrigger>
      </TabsList>

      <TabsContent value="employees">
        <EmployeeTable employees={employees} />
      </TabsContent>

      <TabsContent value="create">
        <CreateEmployeeForm />
      </TabsContent>
    </Tabs>
  );
};

export default UserManagementTabs;
