
import React from 'react';
import { CustomerSection } from './CustomerSection';
import { OrderDetailsSection } from './OrderDetailsSection';
import { PaymentSection } from './PaymentSection';
import { StatusDropdown } from '@/screens/employee/tabs/components/StatusDropdown';
import { StatusSelection } from '@/components/ui/status-selector';
import { getPaymentStatus } from './utils';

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

interface OrderCardContentProps {
  order: Order;
  showActions: boolean;
  onCustomerClick: (e: React.MouseEvent) => void;
  onAssignCustomer: (e: React.MouseEvent) => void;
  onShowQRCode: (e: React.MouseEvent) => void;
  onReceivePayment: (e: React.MouseEvent) => void;
  onStatusUpdate: (statusSelection: StatusSelection) => void;
}

export const OrderCardContent: React.FC<OrderCardContentProps> = ({
  order,
  showActions,
  onCustomerClick,
  onAssignCustomer,
  onShowQRCode,
  onReceivePayment,
  onStatusUpdate
}) => {
  const paymentStatus = getPaymentStatus(order.amount_received, order.total_amount);

  return (
    <div className="flex-1 min-w-0">
      {/* Customer Section */}
      <CustomerSection
        customer={order.customer}
        orderNumber={order.order_number}
        onCustomerClick={onCustomerClick}
        onAssignCustomer={onAssignCustomer}
        onShowQRCode={onShowQRCode}
        showActions={showActions}
      />

      {/* Order Details */}
      <OrderDetailsSection
        items={order.items}
        createdAt={order.created_at}
        readyDate={order.ready_date}
      />

      {/* Bottom Row - Payment button left, Status right */}
      <div className="flex items-center justify-between">
        {/* Payment Section - Left Side */}
        <PaymentSection
          totalAmount={order.total_amount}
          amountReceived={order.amount_received}
          paymentStatus={paymentStatus}
          onReceivePayment={onReceivePayment}
          showActions={showActions}
        />

        {/* Status Change - Right Side */}
        <div onClick={(e) => e.stopPropagation()}>
          <StatusDropdown 
            status={order.status}
            onStatusUpdate={onStatusUpdate}
          />
        </div>
      </div>
    </div>
  );
};
