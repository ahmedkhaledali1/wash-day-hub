
import React from 'react';
import { formatCurrency } from '@/lib/currency';

interface OrderTotalSectionProps {
  subtotal: number;
  adjustment: number;
  total: number;
  amountReceived?: number;
}

export const OrderTotalSection: React.FC<OrderTotalSectionProps> = ({
  subtotal,
  adjustment,
  total,
  amountReceived
}) => {
  return (
    <div className="border-t pt-4 mt-6 space-y-3">
      {/* Subtotal */}
      <div className="flex justify-between items-center">
        <span className="text-base text-black">Subtotal</span>
        <span className="text-base text-black">{formatCurrency(subtotal)}</span>
      </div>
      
      {/* Adjustment (only show if non-zero) */}
      {adjustment !== 0 && (
        <div className="flex justify-between items-center">
          <span className="text-base text-black">Adjustment</span>
          <span className="text-base text-black">{formatCurrency(adjustment)}</span>
        </div>
      )}

      {/* Amount Paid (only show if payment received) */}
      {amountReceived && amountReceived > 0 && (
        <div className="flex justify-between items-center">
          <span className="text-base text-black">Amount Paid</span>
          <span className="text-base text-black">-{formatCurrency(amountReceived)}</span>
        </div>
      )}
      
      {/* Total */}
      <div className="flex justify-between items-center border-t pt-3">
        <span className="text-lg font-semibold text-black">Total</span>
        <span className="text-lg font-semibold text-black">{formatCurrency(total)}</span>
      </div>
    </div>
  );
};
