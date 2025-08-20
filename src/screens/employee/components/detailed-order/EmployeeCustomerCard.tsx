
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Phone, Mail, UserPlus } from 'lucide-react';

interface EmployeeCustomerCardProps {
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer?: () => void;
}

export const EmployeeCustomerCard: React.FC<EmployeeCustomerCardProps> = ({ 
  customer, 
  onCustomerClick,
  onAssignCustomer 
}) => {
  const handleCall = () => {
    if (customer?.phone_number) {
      window.open(`tel:${customer.phone_number}`, '_self');
    }
  };

  const handleEmail = () => {
    if (customer?.email) {
      window.open(`mailto:${customer.email}`, '_self');
    }
  };

  if (!customer) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5" />
            Customer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-500 text-center py-2">No customer assigned</p>
          {onAssignCustomer && (
            <Button
              onClick={onAssignCustomer}
              className="w-full"
              variant="outline"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Customer
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <User className="h-5 w-5" />
          Customer Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Button
            variant="ghost"
            className="p-0 h-auto font-medium text-blue-600 hover:text-blue-800 text-left justify-start"
            onClick={() => onCustomerClick(customer.id)}
          >
            {customer.first_name} {customer.last_name}
          </Button>
          <p className="text-sm text-gray-600">{customer.phone_number}</p>
          {customer.email && (
            <p className="text-sm text-gray-600">{customer.email}</p>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={handleCall}
          >
            <Phone className="h-4 w-4 mr-1" />
            Call
          </Button>
          {customer.email && (
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={handleEmail}
            >
              <Mail className="h-4 w-4 mr-1" />
              Email
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
