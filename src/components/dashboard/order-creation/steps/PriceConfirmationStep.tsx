
import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { PriceConfirmationSection } from '../components/PriceConfirmationSection';
import { PictureAttachmentSection } from '../components/PictureAttachmentSection';
import { OrderReadyDateSection } from '../components/OrderReadyDateSection';

interface PriceConfirmationStepProps {
  orderData: {
    items: any[];
    adjustment: number;
    pictures: File[];
    readyDate: Date | null;
  };
  updateOrderData: (updates: any) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber?: number;
  totalSteps?: number;
}

export const PriceConfirmationStep: React.FC<PriceConfirmationStepProps> = ({
  orderData,
  updateOrderData,
  onNext,
  onBack,
  stepNumber = 2,
  totalSteps = 6
}) => {
  const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal + orderData.adjustment);

  const handleAdjustmentChange = (newAdjustment: number) => {
    // Prevent total from going below zero
    const minAdjustment = -subtotal;
    const validAdjustment = Math.max(minAdjustment, newAdjustment);
    updateOrderData({ adjustment: validAdjustment });
  };

  const handleNext = () => {
    // Validate that a ready date is selected
    if (!orderData.readyDate) {
      toast({
        title: "Ready Date Required",
        description: "Please select a ready date for the order before proceeding.",
        variant: "destructive",
      });
      return;
    }

    // Just proceed to next step without creating order yet
    onNext();
  };

  const isNextDisabled = !orderData.readyDate;

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" onClick={onBack} className="p-0 h-auto">
            <ArrowLeft className="h-6 w-6 text-gray-700" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">Create Order</h1>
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

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6 pb-24">
          <PriceConfirmationSection
            items={orderData.items}
            adjustment={orderData.adjustment}
            onAdjustmentChange={handleAdjustmentChange}
          />

          <PictureAttachmentSection
            pictures={orderData.pictures}
            onPicturesChange={(pictures) => updateOrderData({ pictures })}
          />

          <OrderReadyDateSection
            readyDate={orderData.readyDate}
            onDateChange={(readyDate) => updateOrderData({ readyDate })}
          />

          {/* Extra spacing for scrolling */}
          <div className="h-20"></div>
        </div>
      </ScrollArea>

      {/* Fixed Bottom Button */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex-shrink-0">
        <Button
          onClick={handleNext}
          disabled={isNextDisabled}
          className={`w-full h-14 rounded-2xl font-medium text-base transition-all duration-200 ${
            isNextDisabled 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-gray-900 text-white hover:bg-gray-800'
          }`}
        >
          {!orderData.readyDate ? 'Select Ready Date' : 'Next'}
        </Button>
      </div>
    </div>
  );
};
