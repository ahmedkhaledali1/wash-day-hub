
import React, { useState } from 'react';
import { EmployeeHeader } from '@/components/dashboard/employee/EmployeeHeader';
import { DateFilteredAnalytics } from './components/DateFilteredAnalytics';
import { AllOrdersSection } from './components/AllOrdersSection';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';

interface HomeTabProps {
  firstName?: string;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onSettingsClick?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  firstName,
  searchTerm,
  onSearchChange,
  onSettingsClick
}) => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<any>(null);

  console.log('HomeTab: Rendering with props:', { firstName, searchTerm });

  const handleReceivePayment = (orderId: string, orderData: any) => {
    console.log('HomeTab: Receive payment for order:', orderId, orderData);
    const paymentOrderData = {
      id: orderData.id,
      order_number: orderData.order_number,
      total_amount: orderData.total_amount || 0,
      amount_received: orderData.amount_received || 0
    };
    console.log('HomeTab: Setting payment order data:', paymentOrderData);
    setPaymentOrder(paymentOrderData);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    console.log('HomeTab: Payment successful');
    setShowPaymentModal(false);
    setPaymentOrder(null);
    // The individual sections will handle their own refetch
  };

  const handleClosePaymentModal = () => {
    console.log('HomeTab: Closing payment modal');
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  return (
    <div className="p-4 space-y-8">
      <EmployeeHeader 
        firstName={firstName} 
        onSettingsClick={onSettingsClick}
      />
      
      {/* Section 1: Date Filtered Analytics */}
      <DateFilteredAnalytics />
      
      {/* Section 2: All Orders with Enhanced Design */}
      <AllOrdersSection 
        onReceivePayment={handleReceivePayment}
      />

      {/* Payment Reception Modal */}
      <PaymentReceptionModal
        open={showPaymentModal}
        onClose={handleClosePaymentModal}
        order={paymentOrder}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
