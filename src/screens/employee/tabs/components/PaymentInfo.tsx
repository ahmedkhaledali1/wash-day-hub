
import React from 'react';
import { Badge } from '@/components/ui/badge';

interface PaymentInfoProps {
  totalAmount: number;
  amountPaid?: number;
}

export const PaymentInfo: React.FC<PaymentInfoProps> = ({
  totalAmount,
  amountPaid = 0
}) => {
  const getPaymentStatus = () => {
    if (!totalAmount) return 'unpaid';
    
    if (amountPaid >= totalAmount) return 'paid';
    if (amountPaid > 0) return 'partially_paid';
    return 'unpaid';
  };

  const getPaymentStatusBadge = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 border-green-200 text-xs px-2 py-0.5 font-medium">PAID</Badge>;
      case 'partially_paid':
        return <Badge className="bg-orange-100 text-orange-800 border-orange-200 text-xs px-2 py-0.5 font-medium">PARTIAL</Badge>;
      case 'unpaid':
        return <Badge className="bg-red-100 text-red-800 border-red-200 text-xs px-2 py-0.5 font-medium">UNPAID</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200 text-xs px-2 py-0.5 font-medium">UNKNOWN</Badge>;
    }
  };

  const getAmountDue = () => {
    return Math.max(0, totalAmount - amountPaid);
  };

  const getPaymentDetails = () => {
    const paymentStatus = getPaymentStatus();
    const amountDue = getAmountDue();
    
    if (paymentStatus === 'paid') {
      return null;
    }
    
    if (paymentStatus === 'partially_paid') {
      return (
        <div className="flex flex-col">
          <span className="text-xs text-green-600 font-medium">
            Paid: ${amountPaid.toFixed(2)}
          </span>
          <span className="text-xs text-red-600 font-medium">
            Due: ${amountDue.toFixed(2)}
          </span>
        </div>
      );
    }
    
    return (
      <span className="text-xs text-red-600 font-medium">
        Due: ${amountDue.toFixed(2)}
      </span>
    );
  };

  const paymentStatus = getPaymentStatus();

  return (
    <div className="flex items-center space-x-2">
      {getPaymentStatusBadge(paymentStatus)}
      {getPaymentDetails()}
    </div>
  );
};
