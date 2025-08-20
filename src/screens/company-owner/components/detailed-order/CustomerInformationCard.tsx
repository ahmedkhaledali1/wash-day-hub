
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone } from 'lucide-react';

interface CustomerInformationCardProps {
  order: any;
}

export const CustomerInformationCard: React.FC<CustomerInformationCardProps> = ({ order }) => {
  if (!order.customer) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Phone className="h-4 w-4" />
          Customer Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Customer Name</p>
            <p>{`${order.customer.first_name || ''} ${order.customer.last_name || ''}`}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Phone Number</p>
            <p>{order.customer.phone_number || 'N/A'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
