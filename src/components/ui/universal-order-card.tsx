
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { OrderIcon } from './universal-order-card/OrderIcon';
import { OrderCardContent } from './universal-order-card/OrderCardContent';
import { OrderCardModals } from './universal-order-card/OrderCardModals';
import { useOrderCardActions } from './universal-order-card/hooks/useOrderCardActions';
import { StatusSelection } from '@/components/ui/status-selector';

interface Order {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  ready_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  amount_received: number | null;
  customer_id: string | null;
  notes: string | null;
  employee_notes: string | null;
  pictures_urls: string[] | null;
  qr_code_token: string;
  payment_status?: 'paid' | 'unpaid' | 'partially_paid';
  amount_paid?: number;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

interface UniversalOrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  onOrderClick: (order: Order) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer?: (orderId: string) => void;
  onReceivePayment?: (orderId: string) => void;
  onShowQRCode?: (orderId: string) => void;
  onDataRefresh?: () => void;
  showActions?: boolean;
}

export const UniversalOrderCard: React.FC<UniversalOrderCardProps> = ({
  order,
  onUpdateStatus,
  onOrderClick,
  onCustomerClick,
  onAssignCustomer,
  onReceivePayment,
  onShowQRCode,
  onDataRefresh,
  showActions = true
}) => {
  const {
    selectedImageIndex,
    setSelectedImageIndex,
    showCompleteBothModal,
    setShowCompleteBothModal,
    targetStatus,
    validationModal,
    cancellationModal,
    cancelling,
    handleStatusUpdate,
    handleCardClick,
    handleCustomerClick,
    handleAssignCustomerClick,
    handleReceivePaymentClick,
    handleShowQRCode,
    handlePackageClick,
    handleCloseModal,
    handleCompleteBothSuccess,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    validationAssignCustomer,
    validationReceivePayment
  } = useOrderCardActions({
    order,
    onUpdateStatus,
    onOrderClick,
    onCustomerClick,
    onAssignCustomer,
    onReceivePayment,
    onShowQRCode,
    onDataRefresh
  });

  const hasImages = order.pictures_urls && order.pictures_urls.length > 0;

  return (
    <>
      <Card className="mb-4 border border-border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4" onClick={handleCardClick}>
          <div className="flex items-start space-x-3">
            {/* Left side icon */}
            <OrderIcon
              hasImages={hasImages}
              picturesCount={order.pictures_urls?.length || 0}
              showActions={showActions}
              onPackageClick={(e) => handlePackageClick(e, hasImages, showActions)}
            />

            {/* Order Info */}
            <OrderCardContent
              order={order}
              showActions={showActions}
              onCustomerClick={handleCustomerClick}
              onAssignCustomer={handleAssignCustomerClick}
              onShowQRCode={handleShowQRCode}
              onReceivePayment={handleReceivePaymentClick}
              onStatusUpdate={handleStatusUpdate}
            />
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <OrderCardModals
        picturesUrls={order.pictures_urls}
        showActions={showActions}
        selectedImageIndex={selectedImageIndex}
        onCloseModal={handleCloseModal}
        setSelectedImageIndex={setSelectedImageIndex}
        showCompleteBothModal={showCompleteBothModal}
        onCloseCompleteBothModal={() => setShowCompleteBothModal(false)}
        onCompleteBothSuccess={handleCompleteBothSuccess}
        targetStatus={targetStatus}
        order={order}
        validationModal={validationModal}
        cancellationModal={cancellationModal}
        orderNumber={order.order_number}
        cancelling={cancelling}
        closeValidationModal={closeValidationModal}
        closeCancellationModal={closeCancellationModal}
        handleCancellationConfirm={handleCancellationConfirm}
        validationAssignCustomer={validationAssignCustomer}
        validationReceivePayment={validationReceivePayment}
        validationCompleteBoth={() => {}} // Empty function since Scenario 4 is handled directly
      />
    </>
  );
};
