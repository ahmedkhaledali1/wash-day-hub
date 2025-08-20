
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { OrderReadyDateSection } from './OrderReadyDateSection';

interface EditableOrderDetailsSectionProps {
  paymentTiming: 'pay_now' | 'pay_later' | null;
  paymentMethod: 'cash' | 'card' | 'online' | null;
  amountReceived?: number;
  readyDate: Date | null;
  onPaymentTimingChange: (timing: 'pay_now' | 'pay_later') => void;
  onPaymentMethodChange: (method: 'cash' | 'card' | 'online') => void;
  onAmountReceivedChange: (amount: number) => void;
  onReadyDateChange: (date: Date) => void;
}

export const EditableOrderDetailsSection: React.FC<EditableOrderDetailsSectionProps> = ({
  paymentTiming,
  paymentMethod,
  amountReceived,
  readyDate,
  onPaymentTimingChange,
  onPaymentMethodChange,
  onAmountReceivedChange,
  onReadyDateChange
}) => {
  const paymentMethods = [
    { id: 'cash', name: 'Cash' },
    { id: 'card', name: 'Card' },
    { id: 'online', name: 'Online' }
  ];

  const handleAmountReceivedChange = (newAmount: number) => {
    // Basic validation here - more detailed validation happens in the parent component
    const validAmount = Math.max(0, newAmount);
    onAmountReceivedChange(validAmount);
  };

  return (
    <div className="space-y-6 py-4 border-t">
      <h3 className="text-lg font-semibold">Order Details (Editing)</h3>
      
      {/* Payment Timing */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Payment Timing</Label>
        <RadioGroup 
          value={paymentTiming || ''} 
          onValueChange={(value) => onPaymentTimingChange(value as 'pay_now' | 'pay_later')}
          className="space-y-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="pay_now" id="pay_now" />
            <Label htmlFor="pay_now" className="text-sm">Pay Now</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="pay_later" id="pay_later" />
            <Label htmlFor="pay_later" className="text-sm">Pay Later</Label>
          </div>
        </RadioGroup>
      </div>

      {/* Payment Method (only if Pay Now is selected) */}
      {paymentTiming === 'pay_now' && (
        <div className="space-y-3">
          <Label className="text-base font-medium">Payment Method</Label>
          <RadioGroup 
            value={paymentMethod || ''} 
            onValueChange={(value) => onPaymentMethodChange(value as 'cash' | 'card' | 'online')}
            className="space-y-2"
          >
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-center space-x-2">
                <RadioGroupItem value={method.id} id={method.id} />
                <Label htmlFor={method.id} className="text-sm">{method.name}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      )}

      {/* Amount Received (only if Pay Now is selected) */}
      {paymentTiming === 'pay_now' && (
        <div className="space-y-2">
          <Label htmlFor="amount-received" className="text-base font-medium">Amount Received</Label>
          <Input
            id="amount-received"
            type="number"
            step="0.01"
            value={amountReceived || ''}
            onChange={(e) => handleAmountReceivedChange(parseFloat(e.target.value) || 0)}
            placeholder="$0.00"
            className="h-10"
            min={0}
          />
        </div>
      )}

      {/* Ready Date */}
      <OrderReadyDateSection
        readyDate={readyDate}
        onDateChange={onReadyDateChange}
      />
    </div>
  );
};
