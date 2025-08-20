
import React from 'react';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';
import { StatusChangeValidationModal } from '@/components/ui/status-change-validation-modal';
import { CancellationModal } from '@/components/ui/cancellation-modal';
import { CompleteBothModal } from '@/components/ui/complete-both-modal';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  email?: string;
}

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  amount_received: number | null;
  customer_id: string | null;
  qr_code_token?: string;
  customer: Customer | null;
}

interface DetailedOrderModalsProps {
  order: Order;
  showCustomerAssignment: boolean;
  showQRCodeModal: boolean;
  showPaymentModal: boolean;
  showCompleteBothModal: boolean;
  validationModal: {
    open: boolean;
    statusSelection: { displayStatus: string };
    missingRequirements: string[];
    scenario?: 'direct_change' | 'payment_only' | 'customer_only' | 'both_required';
  };
  cancellationModal: {
    open: boolean;
  };
  cancelling: boolean;
  targetStatus?: string;
  onCloseCustomerAssignment: () => void;
  onCloseQRCode: () => void;
  onClosePayment: () => void;
  onCloseCompleteBoth: () => void;
  onCustomerAssigned: () => void;
  onPaymentSuccess: () => void;
  onCompleteBothSuccess: () => void;
  closeValidationModal: () => void;
  closeCancellationModal: () => void;
  handleCancellationConfirm: (reason: string, attachments: string[]) => Promise<void>;
  handleValidationAssignCustomer: () => void;
  handleValidationReceivePayment: () => void;
  handleCompleteBoth: () => void;
}

export const DetailedOrderModals: React.FC<DetailedOrderModalsProps> = ({
  order,
  showCustomerAssignment,
  showQRCodeModal,
  showPaymentModal,
  showCompleteBothModal,
  validationModal,
  cancellationModal,
  cancelling,
  targetStatus = 'Customer Received',
  onCloseCustomerAssignment,
  onCloseQRCode,
  onClosePayment,
  onCloseCompleteBoth,
  onCustomerAssigned,
  onPaymentSuccess,
  onCompleteBothSuccess,
  closeValidationModal,
  closeCancellationModal,
  handleCancellationConfirm,
  handleValidationAssignCustomer,
  handleValidationReceivePayment,
  handleCompleteBoth
}) => {
  const generateOrderLink = (qrToken?: string) => {
    if (!qrToken) return '';
    return `${window.location.origin}/customer?token=${qrToken}`;
  };

  return (
    <>
      {/* Customer Assignment Modal */}
      <CustomerAssignmentModal
        open={showCustomerAssignment}
        onClose={onCloseCustomerAssignment}
        orderId={order?.id || ''}
        orderNumber={order?.order_number || ''}
        onCustomerAssigned={onCustomerAssigned}
        onCreateNewCustomer={() => {
          // Handle create new customer - for now just close the modal
          onCloseCustomerAssignment();
        }}
      />

      {/* QR Code Modal */}
      <QRCodeModal
        open={showQRCodeModal}
        onClose={onCloseQRCode}
        orderNumber={order?.order_number || ''}
        qrCodeUrl={generateOrderLink(order?.qr_code_token)}
      />

      {/* Payment Reception Modal */}
      <PaymentReceptionModal
        open={showPaymentModal}
        onClose={onClosePayment}
        order={order}
        onPaymentSuccess={onPaymentSuccess}
      />

      {/* Complete Both Modal */}
      <CompleteBothModal
        open={showCompleteBothModal}
        onClose={onCloseCompleteBoth}
        order={order}
        onComplete={onCompleteBothSuccess}
        targetStatus={targetStatus}
      />

      {/* Status Change Validation Modal */}
      <StatusChangeValidationModal
        open={validationModal.open}
        onClose={closeValidationModal}
        missingRequirements={validationModal.missingRequirements}
        onAssignCustomer={handleValidationAssignCustomer}
        onReceivePayment={handleValidationReceivePayment}
        onCompleteBoth={handleCompleteBoth}
        targetStatus={validationModal.statusSelection.displayStatus}
        scenario={validationModal.scenario}
      />

      {/* Cancellation Modal */}
      <CancellationModal
        open={cancellationModal.open}
        onClose={closeCancellationModal}
        onConfirm={handleCancellationConfirm}
        orderNumber={order?.order_number || ''}
        loading={cancelling}
      />
    </>
  );
};
