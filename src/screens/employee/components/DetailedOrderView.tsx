
import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DetailedOrderContent } from './detailed-order/DetailedOrderContent';
import { DetailedOrderModals } from './detailed-order/DetailedOrderModals';
import { useDetailedOrderModals } from './detailed-order/hooks/useDetailedOrderModals';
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
  qr_code_token?: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

interface DetailedOrderViewProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onCustomerClick: (customerId: string) => void;
  onUpdateStatus?: (orderId: string, statusSelection: StatusSelection) => void;
  onAssignCustomer?: (orderId: string) => void;
  onReceivePayment?: (orderId: string, orderData: any) => void;
  onCustomerAssigned?: () => void;
  onDataRefresh?: () => void;
}

export const DetailedOrderView: React.FC<DetailedOrderViewProps> = ({
  order,
  open,
  onClose,
  onCustomerClick,
  onUpdateStatus,
  onAssignCustomer,
  onReceivePayment,
  onCustomerAssigned,
  onDataRefresh
}) => {
  const {
    showCustomerAssignment,
    showQRCodeModal,
    showPaymentModal,
    showCompleteBothModal,
    validationModal,
    cancellationModal,
    cancelling,
    setShowCustomerAssignment,
    setShowQRCodeModal,
    setShowPaymentModal,
    setShowCompleteBothModal,
    handleStatusUpdate,
    handleAssignCustomer,
    handleReceivePayment,
    handleCustomerAssignmentComplete,
    handlePaymentSuccess,
    handleCompleteBothSuccess,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    handleValidationAssignCustomer,
    handleValidationReceivePayment,
    handleCompleteBoth
  } = useDetailedOrderModals({
    order: order || { id: '', total_amount: 0, amount_received: null, customer: null },
    onAssignCustomer,
    onReceivePayment,
    onUpdateStatus,
    onCustomerAssigned: () => {
      if (onCustomerAssigned) {
        onCustomerAssigned();
      }
      if (onDataRefresh) {
        onDataRefresh();
      }
    }
  });

  if (!order) return null;

  const hasCustomer = !!order.customer;

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent side="bottom" className="h-[95vh] p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-left">Order Details</SheetTitle>
          </SheetHeader>
        
          <ScrollArea className="h-full p-4">
            <DetailedOrderContent
              order={order}
              hasCustomer={hasCustomer}
              onStatusUpdate={handleStatusUpdate}
              onCustomerClick={onCustomerClick}
              onAssignCustomer={handleAssignCustomer}
              onShowQRCode={() => setShowQRCodeModal(true)}
              onReceivePayment={handleReceivePayment}
              onDataRefresh={onDataRefresh}
            />
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <DetailedOrderModals
        order={order}
        showCustomerAssignment={showCustomerAssignment}
        showQRCodeModal={showQRCodeModal}
        showPaymentModal={showPaymentModal}
        showCompleteBothModal={showCompleteBothModal}
        validationModal={validationModal}
        cancellationModal={cancellationModal}
        cancelling={cancelling}
        onCloseCustomerAssignment={() => setShowCustomerAssignment(false)}
        onCloseQRCode={() => setShowQRCodeModal(false)}
        onClosePayment={() => setShowPaymentModal(false)}
        onCloseCompleteBoth={() => setShowCompleteBothModal(false)}
        onCustomerAssigned={handleCustomerAssignmentComplete}
        onPaymentSuccess={handlePaymentSuccess}
        onCompleteBothSuccess={handleCompleteBothSuccess}
        closeValidationModal={closeValidationModal}
        closeCancellationModal={closeCancellationModal}
        handleCancellationConfirm={handleCancellationConfirm}
        handleValidationAssignCustomer={handleValidationAssignCustomer}
        handleValidationReceivePayment={handleValidationReceivePayment}
        handleCompleteBoth={handleCompleteBoth}
      />
    </>
  );
};
