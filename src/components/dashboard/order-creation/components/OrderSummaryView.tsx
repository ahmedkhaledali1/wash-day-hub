
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { OrderItemsSection } from './OrderItemsSection';
import { OrderDetailsSection } from './OrderDetailsSection';
import { AttachedPicturesSection } from './AttachedPicturesSection';
import { OrderTotalSection } from './OrderTotalSection';
import { EditableOrderItemsSection } from './EditableOrderItemsSection';
import { EditableOrderTotalSection } from './EditableOrderTotalSection';
import { EditablePicturesSection } from './EditablePicturesSection';
import { EditableOrderDetailsSection } from './EditableOrderDetailsSection';

interface OrderSummaryViewProps {
  orderData: {
    items: any[];
    adjustment: number;
    pictures: File[];
    paymentTiming: 'pay_now' | 'pay_later' | null;
    paymentMethod: 'cash' | 'card' | 'online' | null;
    readyDate: Date | null;
    amountReceived?: number;
  };
  total: number;
  isCreatingOrder: boolean;
  onBack: () => void;
  onConfirmOrder: () => void;
  updateOrderData: (updates: any) => void;
  stepNumber?: number;
  totalSteps?: number;
}

export const OrderSummaryView: React.FC<OrderSummaryViewProps> = ({
  orderData,
  total,
  isCreatingOrder,
  onBack,
  onConfirmOrder,
  updateOrderData,
  stepNumber,
  totalSteps
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate total considering amount received
  const baseTotal = subtotal + orderData.adjustment;
  const amountDue = Math.max(0, baseTotal - (orderData.amountReceived || 0));

  const handleItemQuantityChange = (itemId: string, newQuantity: number) => {
    const updatedItems = orderData.items.map(item => {
      if (item.id === itemId) {
        return { ...item, quantity: Math.max(0, newQuantity) };
      }
      return item;
    }).filter(item => item.quantity > 0); // Remove items with 0 quantity

    updateOrderData({ items: updatedItems });
  };

  const handleAdjustmentChange = (newAdjustment: number) => {
    // Prevent total from going below zero
    const minAdjustment = -subtotal;
    const validAdjustment = Math.max(minAdjustment, newAdjustment);
    updateOrderData({ adjustment: validAdjustment });
  };

  const handleAmountReceivedChange = (newAmount: number) => {
    // Calculate the amount owed after adjustment
    const amountOwed = Math.max(0, subtotal + orderData.adjustment);
    // Ensure amount received is positive and cannot exceed amount owed
    const validAmount = Math.min(Math.max(0, Math.abs(newAmount)), amountOwed);
    
    console.log('OrderSummaryView: Amount validation', {
      input: newAmount,
      subtotal,
      adjustment: orderData.adjustment,
      amountOwed,
      validAmount
    });
    
    updateOrderData({ amountReceived: validAmount });
  };

  const handlePicturesChange = (newPictures: File[]) => {
    updateOrderData({ pictures: newPictures });
  };

  const handlePaymentTimingChange = (timing: 'pay_now' | 'pay_later') => {
    if (timing === 'pay_later') {
      updateOrderData({ 
        paymentTiming: timing,
        paymentMethod: null,
        amountReceived: 0
      });
    } else {
      updateOrderData({ paymentTiming: timing });
    }
  };

  const handlePaymentMethodChange = (method: 'cash' | 'card' | 'online') => {
    updateOrderData({ paymentMethod: method });
  };

  const handleReadyDateChange = (date: Date) => {
    updateOrderData({ readyDate: date });
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center p-4 border-b flex-shrink-0">
        <Button variant="ghost" size="icon" onClick={onBack} className="mr-3">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold">Confirm Order</h1>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-6 pb-4">
            {isEditing ? (
              <EditableOrderItemsSection 
                items={orderData.items}
                onQuantityChange={handleItemQuantityChange}
              />
            ) : (
              <OrderItemsSection 
                items={orderData.items} 
                adjustment={orderData.adjustment} 
              />
            )}

            {/* Totals Section */}
            {isEditing ? (
              <EditableOrderTotalSection 
                subtotal={subtotal}
                adjustment={orderData.adjustment}
                total={amountDue}
                amountReceived={orderData.amountReceived}
                onAdjustmentChange={handleAdjustmentChange}
                onAmountReceivedChange={orderData.paymentTiming === 'pay_now' ? handleAmountReceivedChange : undefined}
              />
            ) : (
              <OrderTotalSection 
                subtotal={subtotal}
                adjustment={orderData.adjustment}
                total={amountDue}
                amountReceived={orderData.amountReceived}
              />
            )}

            {/* Order Details Section */}
            {isEditing ? (
              <EditableOrderDetailsSection
                paymentTiming={orderData.paymentTiming}
                paymentMethod={orderData.paymentMethod}
                amountReceived={orderData.amountReceived}
                readyDate={orderData.readyDate}
                onPaymentTimingChange={handlePaymentTimingChange}
                onPaymentMethodChange={handlePaymentMethodChange}
                onAmountReceivedChange={handleAmountReceivedChange}
                onReadyDateChange={handleReadyDateChange}
              />
            ) : (
              <OrderDetailsSection
                paymentTiming={orderData.paymentTiming}
                paymentMethod={orderData.paymentMethod}
                amountReceived={orderData.amountReceived}
                readyDate={orderData.readyDate}
              />
            )}

            {isEditing ? (
              <EditablePicturesSection 
                pictures={orderData.pictures}
                onPicturesChange={handlePicturesChange}
              />
            ) : (
              <AttachedPicturesSection pictures={orderData.pictures} />
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Fixed Bottom Buttons */}
      <div className="p-4 bg-white border-t flex-shrink-0">
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 h-12 border-gray-300 text-black hover:bg-gray-50 rounded-lg"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? (
              <>Done Editing</>
            ) : (
              <>
                <Edit3 className="h-4 w-4 mr-2" />
                Edit Order
              </>
            )}
          </Button>
          <Button 
            onClick={onConfirmOrder}
            disabled={isCreatingOrder}
            className="flex-1 h-12 bg-black hover:bg-gray-800 text-white rounded-lg"
          >
            {isCreatingOrder ? 'Creating Order...' : 'Confirm Order'}
          </Button>
        </div>
      </div>
    </div>
  );
};
