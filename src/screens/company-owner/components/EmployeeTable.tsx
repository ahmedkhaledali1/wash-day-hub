
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface EmployeeTableProps {
  employees: Profile[];
}

const EmployeeTable = ({ employees }: EmployeeTableProps) => {
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'bg-blue-500';
      case 'employee':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRoleTitle = (role: string) => {
    switch (role) {
      case 'company_admin':
        return 'Admin';
      case 'employee':
        return 'Employee';
      default:
        return 'User';
    }
  };

  const handleManagePermissions = (employeeId: string) => {
    // TODO: Implement permission management
    console.log('Managing permissions for employee:', employeeId);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Company Employees</span>
            </CardTitle>
            <CardDescription>
              Manage employees and their permissions within your company
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {employees.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No employees found for your company.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    {employee.first_name && employee.last_name
                      ? `${employee.first_name} ${employee.last_name}`
                      : 'Not provided'}
                  </TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>
                    <Badge className={`${getRoleColor(employee.role)} text-white`}>
                      {getRoleTitle(employee.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>{employee.phone || 'Not provided'}</TableCell>
                  <TableCell>
                    <Badge variant={employee.is_active ? 'default' : 'secondary'}>
                      {employee.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(employee.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleManagePermissions(employee.id)}
                    >
                      <Settings className="h-4 w-4 mr-1" />
                      Permissions
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default EmployeeTable;
