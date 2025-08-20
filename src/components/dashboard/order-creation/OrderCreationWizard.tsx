import React, { useState } from 'react';
import { SelectItemsStep } from './steps/SelectItemsStep';
import { PriceConfirmationStep } from './steps/PriceConfirmationStep';
import { PaymentSelectionStep } from './steps/PaymentSelectionStep';
import { PaymentMethodStep } from './steps/PaymentMethodStep';
import { OrderConfirmationStep } from './steps/OrderConfirmationStep';
import { toast } from '@/hooks/use-toast';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  service: string;
}

interface OrderData {
  items: OrderItem[];
  adjustment: number;
  pictures: File[];
  readyDate: Date | null;
  paymentTiming: 'pay_now' | 'pay_later' | null;
  paymentMethod: 'cash' | 'card' | 'online' | null;
  amountReceived: number;
  createdOrder?: any;
  qrCodeUrl?: string;
}

interface OrderCreationWizardProps {
  open: boolean;
  onClose: () => void;
}

const getInitialOrderData = (): OrderData => ({
  items: [],
  adjustment: 0,
  pictures: [],
  readyDate: null,
  paymentTiming: null,
  paymentMethod: null,
  amountReceived: 0
});

export const OrderCreationWizard: React.FC<OrderCreationWizardProps> = ({
  open,
  onClose
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [orderData, setOrderData] = useState<OrderData>(getInitialOrderData());

  const updateOrderData = (updates: Partial<OrderData>) => {
    setOrderData(prev => ({ ...prev, ...updates }));
  };

  const resetOrderData = () => {
    setOrderData(getInitialOrderData());
    setCurrentStep(0);
  };

  const handleClose = () => {
    resetOrderData();
    onClose();
  };

  const nextStep = () => {
    // Handle conditional navigation based on payment timing
    if (currentStep === 2 && orderData.paymentTiming === 'pay_later') {
      // Skip PaymentMethodStep (step 3) and go directly to OrderConfirmationStep (step 4)
      setCurrentStep(4);
    } else if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final step - close the wizard and show success message
      toast({
        title: "Order Process Complete",
        description: "You can now proceed to manage your orders.",
      });
      handleClose();
    }
  };

  const prevStep = () => {
    // Handle conditional navigation when going back
    if (currentStep === 4 && orderData.paymentTiming === 'pay_later') {
      // Go back to PaymentSelectionStep (step 2) instead of PaymentMethodStep (step 3)
      setCurrentStep(2);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getStepNumber = () => {
    // Calculate actual step number for progress indicator
    if (currentStep === 0) return 1; // Select Items
    if (currentStep === 1) return 2; // Price Confirmation  
    if (currentStep === 2) return 3; // Payment Selection
    if (currentStep === 3) return 4; // Payment Method (only for pay_now)
    if (currentStep === 4) {
      // Order Confirmation with assignment - final step
      return orderData.paymentTiming === 'pay_later' ? 4 : 5;
    }
    return currentStep + 1;
  };

  const getTotalSteps = () => {
    return orderData.paymentTiming === 'pay_later' ? 4 : 5;
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: // Select Items
        return (
          <SelectItemsStep 
            orderData={orderData} 
            updateOrderData={updateOrderData} 
            onNext={nextStep}
            onBack={handleClose}
            stepNumber={getStepNumber()}
            totalSteps={getTotalSteps()}
          />
        );
      case 1: // Price Confirmation
        return (
          <PriceConfirmationStep 
            orderData={orderData} 
            updateOrderData={updateOrderData} 
            onNext={nextStep}
            onBack={prevStep}
            stepNumber={getStepNumber()}
            totalSteps={getTotalSteps()}
          />
        );
      case 2: // Payment Selection
        return (
          <PaymentSelectionStep 
            orderData={orderData} 
            updateOrderData={updateOrderData} 
            onNext={nextStep}
            onBack={prevStep}
            stepNumber={getStepNumber()}
            totalSteps={getTotalSteps()}
          />
        );
      case 3: // Payment Method (only if Pay Now selected)
        return (
          <PaymentMethodStep 
            orderData={orderData} 
            updateOrderData={updateOrderData} 
            onNext={nextStep}
            onBack={prevStep}
            stepNumber={getStepNumber()}
            totalSteps={getTotalSteps()}
          />
        );
      case 4: // Order Confirmation/Summary with Assignment
        return (
          <OrderConfirmationStep 
            orderData={orderData} 
            updateOrderData={updateOrderData} 
            onNext={nextStep}
            onBack={prevStep}
            stepNumber={getStepNumber()}
            totalSteps={getTotalSteps()}
          />
        );
      default:
        return null;
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-white z-50">
      {renderStep()}
    </div>
  );
};
