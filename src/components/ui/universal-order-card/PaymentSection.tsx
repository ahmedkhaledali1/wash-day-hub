
import React from 'react';
import { DollarSign } from 'lucide-react';

interface PaymentSectionProps {
  totalAmount: number;
  amountReceived: number | null;
  paymentStatus: 'paid' | 'unpaid' | 'partially_paid';
  onReceivePayment?: (e: React.MouseEvent) => void;
  showActions: boolean;
}

export const PaymentSection: React.FC<PaymentSectionProps> = ({
  totalAmount,
  amountReceived,
  paymentStatus,
  onReceivePayment,
  showActions
}) => {
  const isUnpaid = paymentStatus === 'unpaid' || paymentStatus === 'partially_paid';

  return (
    <div className="flex items-center gap-2">
      {showActions && onReceivePayment && isUnpaid && (
        <>
          <button
            onClick={onReceivePayment}
            className="w-6 h-6 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-colors"
            title="Receive Payment"
          >
            <DollarSign className="h-3 w-3 text-white" />
          </button>
          <span className="text-xs text-red-600 font-medium">
            Due: ${(totalAmount - (amountReceived || 0)).toFixed(2)}
          </span>
        </>
      )}
    </div>
  );
};
