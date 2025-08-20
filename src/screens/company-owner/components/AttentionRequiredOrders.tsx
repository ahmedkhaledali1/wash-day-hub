
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import { StatusSelector, StatusSelection } from '@/components/ui/status-selector';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface Order {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  qr_code_token: string;
  customer?: {
    first_name: string;
    last_name: string;
    phone_number: string;
  };
  employee?: {
    first_name: string;
    last_name: string;
  };
}

interface AttentionRequiredOrdersProps {
  orders: Order[];
  selectedOrderId: string | null;
  onOrderSelect: (orderId: string) => void;
  onOrderDeselect: () => void;
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
}

export const AttentionRequiredOrders: React.FC<AttentionRequiredOrdersProps> = ({
  orders,
  selectedOrderId,
  onOrderSelect,
  onOrderDeselect,
  onUpdateStatus
}) => {
  const attentionRequiredOrders = orders.filter(order => 
    ['issue', 'overdue', 'returned', 'payment_pending', 'on_hold'].includes(order.status)
  );

  if (attentionRequiredOrders.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <span>Attention Required ({attentionRequiredOrders.length})</span>
        </CardTitle>
        <CardDescription>Orders that need immediate attention</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {attentionRequiredOrders.map((order) => (
            <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg bg-red-50">
              <div>
                <p className="font-medium">{getShortOrderNumber(order.order_number)}</p>
                <p className="text-sm text-gray-600">
                  {order.customer ? `${order.customer.first_name} ${order.customer.last_name}` : 'Unassigned'}
                </p>
                <StatusBadge status={order.status} />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="cursor-pointer">
                    <StatusBadge status={order.status} className="hover:opacity-80 transition-opacity" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80 p-4 bg-white border shadow-lg z-50">
                  <StatusSelector
                    onChange={(statusSelection) => onUpdateStatus(order.id, statusSelection)}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
