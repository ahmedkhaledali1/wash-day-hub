import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';

interface PaymentMethodStepProps {
  orderData: {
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

export const PaymentMethodStep: React.FC<PaymentMethodStepProps> = ({
  orderData,
  updateOrderData,
  onNext,
  onBack,
  stepNumber = 4,
  totalSteps = 6
}) => {
  const paymentMethods = [
    { id: 'cash', name: 'Cash' },
    { id: 'card', name: 'Card' },
    { id: 'online', name: 'Online' }
  ];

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
            onClick={() => updateOrderData({ paymentTiming: 'pay_now' })}
            className={`w-full p-4 rounded-lg border-2 flex items-center justify-between ${
              orderData.paymentTiming === 'pay_now'
                ? 'border-black bg-gray-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <span className="font-medium">Pay Now</span>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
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
            onClick={() => updateOrderData({ paymentTiming: 'pay_later' })}
            className={`w-full p-4 rounded-lg border-2 flex items-center justify-between ${
              orderData.paymentTiming === 'pay_later'
                ? 'border-black bg-gray-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <span className="font-medium">Pay Later</span>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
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

        <div>
          <h3 className="font-semibold text-lg mb-4">Payment Method</h3>
          
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => updateOrderData({ paymentMethod: method.id })}
                className={`w-full p-4 rounded-lg border-2 flex items-center justify-between ${
                  orderData.paymentMethod === method.id
                    ? 'border-black bg-gray-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <span className="font-medium">{method.name}</span>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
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
          <Label htmlFor="amount">Amount Received</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            value={orderData.amountReceived}
            onChange={(e) => updateOrderData({ amountReceived: parseFloat(e.target.value) || 0 })}
            placeholder="$0.00"
            className="h-12"
          />
        </div>
      </div>

      {/* Next Button */}
      <div className="p-4">
        <Button
          onClick={onNext}
          className="w-full h-12 bg-black hover:bg-gray-800 text-white rounded-lg"
        >
          Next
        </Button>
      </div>
    </div>
  );
};
