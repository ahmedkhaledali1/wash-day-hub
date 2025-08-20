
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';

interface EmployeeInformationCardProps {
  order: any;
}

export const EmployeeInformationCard: React.FC<EmployeeInformationCardProps> = ({ order }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-4 w-4" />
          Employee Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Employee Name</p>
            <p>{order.employee ? `${order.employee.first_name} ${order.employee.last_name}` : 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Employee ID</p>
            <p className="font-mono text-sm">{order.employee_id || 'N/A'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
