
import React from 'react';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/currency';

interface EditableOrderTotalSectionProps {
  subtotal: number;
  adjustment: number;
  total: number;
  amountReceived?: number;
  onAdjustmentChange: (adjustment: number) => void;
  onAmountReceivedChange?: (amount: number) => void;
}

export const EditableOrderTotalSection: React.FC<EditableOrderTotalSectionProps> = ({
  subtotal,
  adjustment,
  total,
  amountReceived,
  onAdjustmentChange,
  onAmountReceivedChange
}) => {
  const handleAdjustmentChange = (newAdjustment: number) => {
    // Prevent total from going below zero
    const minAdjustment = -subtotal;
    const validAdjustment = Math.max(minAdjustment, newAdjustment);
    onAdjustmentChange(validAdjustment);
  };

  const handleAmountReceivedChange = (newAmount: number) => {
    if (onAmountReceivedChange) {
      // Calculate the amount owed after adjustment
      const amountOwed = Math.max(0, subtotal + adjustment);
      // Ensure amount received is always positive and cannot exceed amount owed
      const validAmount = Math.min(Math.max(0, Math.abs(newAmount)), amountOwed);
      console.log('EditableOrderTotalSection: Amount validation', {
        input: newAmount,
        subtotal,
        adjustment,
        amountOwed,
        validAmount
      });
      onAmountReceivedChange(validAmount);
    }
  };

  const amountOwed = Math.max(0, subtotal + adjustment);

  return (
    <div className="border-t pt-4 mt-6 space-y-3">
      {/* Subtotal */}
      <div className="flex justify-between items-center">
        <span className="text-base text-black">Subtotal</span>
        <span className="text-base text-black">{formatCurrency(subtotal)}</span>
      </div>
      
      {/* Editable Adjustment */}
      <div className="flex justify-between items-center">
        <span className="text-base text-black">Adjustment</span>
        <div className="w-24">
          <Input
            type="number"
            step="0.01"
            value={adjustment || ''}
            onChange={(e) => handleAdjustmentChange(parseFloat(e.target.value) || 0)}
            placeholder="0"
            className="h-8 text-right text-sm"
            min={-subtotal}
          />
        </div>
      </div>

      {/* Editable Amount Paid (if handler provided) */}
      {onAmountReceivedChange && (
        <div className="flex justify-between items-center">
          <span className="text-base text-black">Amount Paid</span>
          <div className="w-24">
            <Input
              type="number"
              step="0.01"
              value={amountReceived || ''}
              onChange={(e) => handleAmountReceivedChange(parseFloat(e.target.value) || 0)}
              placeholder="0"
              className="h-8 text-right text-sm"
              min={0}
              max={amountOwed}
            />
          </div>
        </div>
      )}
      
      {/* Total */}
      <div className="flex justify-between items-center border-t pt-3">
        <span className="text-lg font-semibold text-black">Total</span>
        <span className="text-lg font-semibold text-black">{formatCurrency(Math.max(0, total))}</span>
      </div>
    </div>
  );
};
