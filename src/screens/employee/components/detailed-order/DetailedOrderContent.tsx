
import React from 'react';
import { EmployeeOrderInfoCard } from './EmployeeOrderInfoCard';
import { EmployeeCustomerCard } from './EmployeeCustomerCard';
import { EmployeeItemsCard } from './EmployeeItemsCard';
import { EmployeePaymentCard } from './EmployeePaymentCard';
import { EmployeeTimelineCard } from './EmployeeTimelineCard';
import { EmployeeNotesCard } from './EmployeeNotesCard';
import { EmployeePicturesCard } from './EmployeePicturesCard';
import { StatusSelection } from '@/components/ui/status-selector';
import { useDetailedOrderModals } from './hooks/useDetailedOrderModals';
import { DetailedOrderModals } from './DetailedOrderModals';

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
  cancellation_reason?: string | null;
  cancellation_attachments?: string[] | null;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

interface DetailedOrderContentProps {
  order: Order;
  hasCustomer: boolean;
  onStatusUpdate: (statusSelection: StatusSelection) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer: () => void;
  onShowQRCode: () => void;
  onReceivePayment: () => void;
  onDataRefresh?: () => void;
}

export const DetailedOrderContent: React.FC<DetailedOrderContentProps> = ({
  order,
  hasCustomer,
  onStatusUpdate,
  onCustomerClick,
  onAssignCustomer,
  onShowQRCode,
  onReceivePayment,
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
    targetStatus,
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
    order,
    onAssignCustomer,
    onReceivePayment,
    onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => {
      onStatusUpdate(statusSelection);
    },
    onCustomerAssigned: () => {
      // Trigger data refresh when customer is assigned
      if (onDataRefresh) {
        onDataRefresh();
      }
    }
  });

  return (
    <>
      <div className="space-y-4">
        <EmployeeOrderInfoCard
          order={order}
          hasCustomer={hasCustomer}
          onStatusUpdate={handleStatusUpdate}
          onAssignCustomer={handleAssignCustomer}
          onShowQRCode={onShowQRCode}
          onReceivePayment={handleReceivePayment}
        />

        {hasCustomer && order.customer && (
          <EmployeeCustomerCard
            customer={order.customer}
            onCustomerClick={onCustomerClick}
          />
        )}

        <EmployeeItemsCard items={order.items || []} />

        <EmployeePaymentCard
          payment={{
            total_amount: order.total_amount,
            amount_received: order.amount_received,
            payment_method: order.payment_method,
            payment_timing: order.payment_timing
          }}
          onReceivePayment={handleReceivePayment}
        />

        <EmployeeTimelineCard
          timeline={{
            created_at: order.created_at,
            ready_date: order.ready_date,
            pickup_date: order.pickup_date,
            delivery_date: order.delivery_date
          }}
        />

        <EmployeeNotesCard
          notes={{
            customer_notes: order.notes,
            employee_notes: order.employee_notes,
            cancellation_reason: order.cancellation_reason,
            cancellation_attachments: order.cancellation_attachments
          }}
        />

        <EmployeePicturesCard pictures={order.pictures_urls} />
      </div>

      <DetailedOrderModals
        order={order}
        showCustomerAssignment={showCustomerAssignment}
        showQRCodeModal={showQRCodeModal}
        showPaymentModal={showPaymentModal}
        showCompleteBothModal={showCompleteBothModal}
        validationModal={validationModal}
        cancellationModal={cancellationModal}
        cancelling={cancelling}
        targetStatus={targetStatus}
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
