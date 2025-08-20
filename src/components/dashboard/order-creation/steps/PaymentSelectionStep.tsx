
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';

interface PaymentSelectionStepProps {
  orderData: {
    items: { price: number; quantity: number }[];
    adjustment: number;
    paymentTiming: 'pay_now' | 'pay_later' | null;
    paymentMethod: 'cash' | 'card' | 'online' | null;
    amountReceived: number;
  };
  updateOrderData: (updates: any) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber?: number;
  totalSteps?: number;
}

export const PaymentSelectionStep: React.FC<PaymentSelectionStepProps> = ({
  orderData,
  updateOrderData,
  onNext,
  onBack,
  stepNumber = 3,
  totalSteps = 6
}) => {
  // Set default to 'pay_later' if no selection has been made
  React.useEffect(() => {
    if (!orderData.paymentTiming) {
      updateOrderData({ paymentTiming: 'pay_later' });
    }
  }, [orderData.paymentTiming, updateOrderData]);

  const paymentMethods = [
    { id: 'cash', name: 'Cash' },
    { id: 'card', name: 'Card' },
    { id: 'online', name: 'Online' }
  ];

  const handlePaymentTimingChange = (timing: 'pay_now' | 'pay_later') => {
    if (timing === 'pay_later') {
      // Clear payment method and amount when switching to pay_later
      updateOrderData({ 
        paymentTiming: timing,
        paymentMethod: null, 
        amountReceived: 0 
      });
    } else {
      // Just update timing for pay_now
      updateOrderData({ paymentTiming: timing });
    }
  };

  const handleAmountReceivedChange = (newAmount: number) => {
    // Calculate subtotal and amount owed after adjustment
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const amountOwed = Math.max(0, subtotal + orderData.adjustment);
    
    // Ensure amount is positive and doesn't exceed amount owed
    const validAmount = Math.min(Math.max(0, Math.abs(newAmount)), amountOwed);
    
    console.log('PaymentSelectionStep: Amount validation', {
      input: newAmount,
      subtotal,
      adjustment: orderData.adjustment,
      amountOwed,
      validAmount
    });
    
    updateOrderData({ amountReceived: validAmount });
  };

  const handleNext = () => {
    if (orderData.paymentTiming === 'pay_now') {
      // For pay_now, require payment method to be selected
      if (orderData.paymentMethod) {
        onNext();
      }
    } else {
      // For pay_later, can proceed directly to Order Summary
      onNext();
    }
  };

  const canProceed = orderData.paymentTiming === 'pay_later' || 
                    (orderData.paymentTiming === 'pay_now' && orderData.paymentMethod);

  // Calculate max amount that can be received
  const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const maxAmount = Math.max(0, subtotal + orderData.adjustment);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Create Order</h1>
        </div>
        
        {/* Progress dots */}
        <div className="flex space-x-1">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div 
              key={i}
              className={`w-2 h-2 rounded-full ${
                i + 1 === stepNumber ? 'bg-gray-900' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 p-4 space-y-6">
        <h3 className="font-semibold text-lg">Payment Selection</h3>
        
        <div className="space-y-3">
          <button
            onClick={() => handlePaymentTimingChange('pay_now')}
            className={`w-full p-4 rounded-lg border-2 flex items-center justify-between transition-all duration-200 ${
              orderData.paymentTiming === 'pay_now'
                ? 'border-black bg-gray-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <span className="font-medium">Pay Now</span>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
              orderData.paymentTiming === 'pay_now'
                ? 'border-black bg-black'
                : 'border-gray-300'
            }`}>
              {orderData.paymentTiming === 'pay_now' && (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
          </button>
          
          <button
            onClick={() => handlePaymentTimingChange('pay_later')}
            className={`w-full p-4 rounded-lg border-2 flex items-center justify-between transition-all duration-200 ${
              orderData.paymentTiming === 'pay_later'
                ? 'border-black bg-gray-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <span className="font-medium">Pay Later</span>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
              orderData.paymentTiming === 'pay_later'
                ? 'border-black bg-black'
                : 'border-gray-300'
            }`}>
              {orderData.paymentTiming === 'pay_later' && (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
          </button>
        </div>

        {/* Payment Method Section - Only shown when Pay Now is selected */}
        {orderData.paymentTiming === 'pay_now' && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
            <div>
              <h3 className="font-semibold text-lg mb-4">Payment Method</h3>
              
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => updateOrderData({ paymentMethod: method.id })}
                    className={`w-full p-4 rounded-lg border-2 flex items-center justify-between transition-all duration-200 ${
                      orderData.paymentMethod === method.id
                        ? 'border-black bg-gray-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <span className="font-medium">{method.name}</span>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      orderData.paymentMethod === method.id
                        ? 'border-black bg-black'
                        : 'border-gray-300'
                    }`}>
                      {orderData.paymentMethod === method.id && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="amount">Amount Received (Max: ${maxAmount.toFixed(2)})</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={orderData.amountReceived || ''}
                onChange={(e) => handleAmountReceivedChange(parseFloat(e.target.value) || 0)}
                placeholder={`$0.00 (Max: $${maxAmount.toFixed(2)})`}
                className="h-12"
                min={0}
                max={maxAmount}
              />
            </div>
          </div>
        )}
      </div>

      {/* Next Button */}
      <div className="p-4">
        <Button
          onClick={handleNext}
          disabled={!canProceed}
          className="w-full h-12 bg-black hover:bg-gray-800 text-white rounded-lg disabled:bg-gray-300 disabled:text-gray-500 transition-all duration-200"
        >
          Next
        </Button>
      </div>
    </div>
  );
};
