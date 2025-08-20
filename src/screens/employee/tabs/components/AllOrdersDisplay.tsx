
import React from 'react';
import { UniversalOrderCard } from '@/components/ui/universal-order-card';
import { StatusSelection } from '@/components/ui/status-selector';

interface Order {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  ready_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  amount_received: number | null;
  customer_id: string | null;
  notes: string | null;
  employee_notes: string | null;
  pictures_urls: string[] | null;
  qr_code_token: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

interface AllOrdersDisplayProps {
  orders: Order[];
  searchTerm: string;
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  onOrderClick: (order: Order) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer: (orderId: string) => void;
  onReceivePayment: (orderId: string) => void;
  onShowQRCode: (orderId: string) => void;
  onDataRefresh?: () => void;
}

export const AllOrdersDisplay: React.FC<AllOrdersDisplayProps> = ({
  orders,
  searchTerm,
  onUpdateStatus,
  onOrderClick,
  onCustomerClick,
  onAssignCustomer,
  onReceivePayment,
  onShowQRCode,
  onDataRefresh
}) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        {searchTerm ? 'No orders found matching your search.' : 'No orders found.'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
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
          onDataRefresh={onDataRefresh}
        />
      ))}
    </div>
  );
};
