
import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { OrderSummaryView } from '../components/OrderSummaryView';
import { QRCodeView } from '../components/QRCodeView';

interface OrderConfirmationStepProps {
  orderData: {
    items: any[];
    adjustment: number;
    pictures: File[];
    paymentTiming: 'pay_now' | 'pay_later' | null;
    paymentMethod: 'cash' | 'card' | 'online' | null;
    readyDate: Date | null;
    amountReceived: number;
  };
  updateOrderData: (updates: any) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber?: number;
  totalSteps?: number;
}

export const OrderConfirmationStep: React.FC<OrderConfirmationStepProps> = ({
  orderData,
  updateOrderData,
  onNext,
  onBack,
  stepNumber = 5,
  totalSteps = 5
}) => {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [qrCodeUrl, setQRCodeUrl] = useState<string>('');

  const uploadPicturesToStorage = async (pictures: File[]): Promise<string[]> => {
    if (pictures.length === 0) {
      console.log('No pictures to upload');
      return [];
    }

    console.log('Starting upload of', pictures.length, 'pictures');
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < pictures.length; i++) {
        const file = pictures[i];
        console.log(`Uploading picture ${i + 1}:`, file.name);
        
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `orders/${fileName}`;

        console.log('Upload path:', filePath);

        const { data, error } = await supabase.storage
          .from('order-pictures')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          console.error('Upload error for', file.name, ':', error);
          throw new Error(`Failed to upload ${file.name}: ${error.message}`);
        }

        console.log('Upload successful:', data);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('order-pictures')
          .getPublicUrl(filePath);

        console.log('Public URL:', publicUrl);
        uploadedUrls.push(publicUrl);
      }

      console.log('All uploads completed. URLs:', uploadedUrls);
      return uploadedUrls;
    } catch (error: any) {
      console.error('Error uploading pictures:', error);
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload pictures",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleConfirmOrder = async () => {
    if (isCreatingOrder) return;

    setIsCreatingOrder(true);
    
    try {
      // Calculate totals
      const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const totalAmount = subtotal + orderData.adjustment;

      // Upload pictures to storage first
      let pictureUrls: string[] = [];
      if (orderData.pictures.length > 0) {
        console.log('Uploading pictures to storage...');
        try {
          pictureUrls = await uploadPicturesToStorage(orderData.pictures);
          console.log('Pictures uploaded successfully:', pictureUrls);
        } catch (uploadError) {
          console.error('Picture upload failed:', uploadError);
          toast({
            title: "Upload Error",
            description: "Failed to upload pictures. Order will be created without pictures.",
            variant: "destructive",
          });
          // Continue with order creation even if picture upload fails
        }
      }

      // Prepare comprehensive order data with uploaded picture URLs
      const orderPayload = {
        items: orderData.items.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          service: item.service
        })),
        adjustment: orderData.adjustment,
        paymentTiming: orderData.paymentTiming,
        paymentMethod: orderData.paymentMethod,
        amountReceived: orderData.amountReceived,
        readyDate: orderData.readyDate?.toISOString(),
        pictures: pictureUrls, // Pass the uploaded URLs instead of File objects
        notes: orderData.adjustment !== 0 ? `Adjustment: $${orderData.adjustment}` : undefined,
        totalAmount: totalAmount,
        deliveryDate: orderData.readyDate?.toISOString()
      };

      console.log('Creating order with payload:', {
        ...orderPayload,
        pictures_count: pictureUrls.length
      });

      const { data, error } = await supabase.functions.invoke('create-order', {
        body: orderPayload
      });

      if (error) {
        console.error('Order creation error:', error);
        throw error;
      }

      if (data?.error) {
        console.error('Function returned error:', data.error);
        throw new Error(data.error);
      }

      console.log('Order created successfully:', data);
      
      setCreatedOrder(data.order);
      setQRCodeUrl(data.qrCodeUrl);
      updateOrderData({ createdOrder: data.order, qrCodeUrl: data.qrCodeUrl });
      
      toast({
        title: "Success",
        description: `Order ${data.order.order_number} created successfully${pictureUrls.length > 0 ? ` with ${pictureUrls.length} picture(s)` : ''}!`,
      });

    } catch (error: any) {
      console.error('Error creating order:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive",
      });
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Show QR code view after order is created
  if (createdOrder) {
    // Calculate total for QRCodeView
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + orderData.adjustment;

    // Create enhanced orderData with created order info
    const enhancedOrderData = {
      ...orderData,
      createdOrder,
      qrCodeUrl
    };

    return (
      <QRCodeView
        orderData={enhancedOrderData}
        total={total}
        onBack={onBack}
        onNext={onNext}
      />
    );
  }

  // Calculate total for display
  const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + orderData.adjustment;

  return (
    <OrderSummaryView
      orderData={orderData}
      total={total}
      isCreatingOrder={isCreatingOrder}
      onBack={onBack}
      onConfirmOrder={handleConfirmOrder}
      updateOrderData={updateOrderData}
      stepNumber={stepNumber}
      totalSteps={totalSteps}
    />
  );
};
