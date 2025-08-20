
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from './utils/orderUtils';

interface OrderInformationCardProps {
  order: any;
  total: number;
}

export const OrderInformationCard: React.FC<OrderInformationCardProps> = ({ order, total }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Order Information</span>
          <Badge variant={order.status === 'pending' ? 'secondary' : 'default'}>
            {order.status || 'Unknown'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Order Number</p>
            <p className="font-mono">{order.order_number || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Amount</p>
            <p className="font-semibold text-lg">{formatCurrency(total)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Created</p>
            <p>{formatDate(order.created_at)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Last Updated</p>
            <p>{formatDate(order.updated_at)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
