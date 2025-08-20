
import React from 'react';
import { UniversalOrderCard } from '@/components/ui/universal-order-card';
import { StatusSelection } from '@/components/ui/status-selector';
import { AlertCircle, Clock, CheckCircle } from 'lucide-react';

interface OrderGroupProps {
  title: string;
  orders: any[];
  type: 'late' | 'in_progress' | 'ready';
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  onOrderClick: (order: any) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer: (orderId: string) => void;
  onReceivePayment: (orderId: string) => void;
  onShowQRCode: (orderId: string) => void;
}

export const OrderGroup: React.FC<OrderGroupProps> = ({
  title,
  orders,
  type,
  onUpdateStatus,
  onOrderClick,
  onCustomerClick,
  onAssignCustomer,
  onReceivePayment,
  onShowQRCode
}) => {
  if (orders.length === 0) return null;

  const getGroupIcon = () => {
    switch (type) {
      case 'late':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'ready':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
    }
  };

  const getGroupColor = () => {
    switch (type) {
      case 'late':
        return 'border-l-red-500 bg-red-50/50';
      case 'in_progress':
        return 'border-l-blue-500 bg-blue-50/50';
      case 'ready':
        return 'border-l-green-500 bg-green-50/50';
    }
  };

  return (
    <div className={`border-l-4 ${getGroupColor()} rounded-r-lg p-4 space-y-4`}>
      <div className="flex items-center gap-2 mb-3">
        {getGroupIcon()}
        <h3 className="font-semibold text-lg">{title}</h3>
        <span className="text-sm text-muted-foreground">({orders.length})</span>
      </div>
      
      <div className="space-y-3">
        {orders.map((order) => (
          <UniversalOrderCard
            key={order.id}
            order={order}
            onUpdateStatus={onUpdateStatus}
            onOrderClick={onOrderClick}
            onCustomerClick={onCustomerClick}
            onAssignCustomer={onAssignCustomer}
            onReceivePayment={onReceivePayment}
            onShowQRCode={onShowQRCode}
            showActions={true}
          />
        ))}
      </div>
    </div>
  );
};
