
import React from 'react';

interface OrderDetailsSectionProps {
  paymentTiming: 'pay_now' | 'pay_later' | null;
  paymentMethod: 'cash' | 'card' | 'online' | null;
  amountReceived?: number;
  readyDate: Date | null;
}

export const OrderDetailsSection: React.FC<OrderDetailsSectionProps> = ({
  paymentTiming,
  paymentMethod,
  amountReceived,
  readyDate
}) => {
  const getPaymentMethodDisplay = () => {
    if (paymentTiming === 'pay_later') {
      return 'Pay Later';
    } else if (paymentTiming === 'pay_now' && paymentMethod) {
      const methodNames = {
        'cash': 'Cash',
        'card': 'Card', 
        'online': 'Online'
      };
      return methodNames[paymentMethod] || paymentMethod;
    }
    return 'Not specified';
  };

  return (
    <div className="space-y-4 py-4 border-t">
      <h3 className="text-lg font-semibold">Order Details</h3>
      <div className="flex justify-between items-center">
        <span className="text-base text-black">Payment Method</span>
        <span className="text-base text-black">{getPaymentMethodDisplay()}</span>
      </div>
      
      {/* Show amount received if payment is now */}
      {paymentTiming === 'pay_now' && amountReceived && amountReceived > 0 && (
        <div className="flex justify-between items-center">
          <span className="text-base text-black">Amount Received</span>
          <span className="text-base text-black">${amountReceived.toFixed(2)}</span>
        </div>
      )}
      
      <div className="flex justify-between items-center">
        <span className="text-base text-black">Ready Date</span>
        <span className="text-base text-black">
          {readyDate ? readyDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }) : 'Not specified'}
        </span>
      </div>
    </div>
  );
};
