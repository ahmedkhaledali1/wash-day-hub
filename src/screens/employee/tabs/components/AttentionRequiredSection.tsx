
import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

interface Order {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  customer: {
    first_name: string;
    last_name: string;
  } | null;
}

interface AttentionRequiredSectionProps {
  orders: Order[];
  onUpdateStatus: (orderId: string) => void;
}

export const AttentionRequiredSection: React.FC<AttentionRequiredSectionProps> = ({
  orders,
  onUpdateStatus
}) => {
  const attentionRequiredOrders = orders.filter(order => 
    ['issue', 'overdue', 'returned', 'payment_pending', 'on_hold'].includes(order.status)
  );

  const getIssueDescription = (status: string) => {
    switch (status) {
      case 'overdue': return 'Overdue';
      case 'returned': return 'Customer rejected quality';
      case 'payment_pending': return 'Payment pending';
      case 'on_hold': return 'Needs manual resolution';
      default: return 'Issue reported';
    }
  };

  return (
    <div className="border-t pt-4">
      <div className="flex items-center space-x-2 mb-4">
        <AlertTriangle className="h-5 w-5 text-red-500" />
        <h2 className="text-lg font-semibold">Attention Required</h2>
      </div>

      {attentionRequiredOrders.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-gray-600 font-medium">No Orders Need Attention</p>
            <p className="text-sm text-gray-500">All orders are running smoothly</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {attentionRequiredOrders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-1">Order #{order.order_number}</h3>
                    <p className="text-sm text-gray-600 mb-1">
                      Issue: {getIssueDescription(order.status)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Customer: {order.customer 
                        ? `${order.customer.first_name} ${order.customer.last_name}`
                        : 'Unassigned'
                      }
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onUpdateStatus(order.id)}
                  >
                    Update Status
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
