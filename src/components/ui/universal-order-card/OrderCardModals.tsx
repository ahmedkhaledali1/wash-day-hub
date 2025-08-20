
import React from 'react';
import { PictureSection } from './PictureSection';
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
  customer: Customer | null;
}

interface OrderCardModalsProps {
  picturesUrls: string[] | null;
  showActions: boolean;
  selectedImageIndex: number | null;
  onCloseModal: () => void;
  setSelectedImageIndex: (index: number | null) => void;
  showCompleteBothModal?: boolean;
  onCloseCompleteBothModal?: () => void;
  onCompleteBothSuccess?: () => void;
  targetStatus?: string;
  order?: Order;
  validationModal: {
    open: boolean;
    statusSelection: { displayStatus: string };
    missingRequirements: string[];
    scenario?: 'direct_change' | 'payment_only' | 'customer_only' | 'both_required';
  };
  cancellationModal: {
    open: boolean;
  };
  orderNumber: string;
  cancelling: boolean;
  closeValidationModal: () => void;
  closeCancellationModal: () => void;
  handleCancellationConfirm: (reason: string, attachments: string[]) => Promise<void>;
  validationAssignCustomer: () => void;
  validationReceivePayment: () => void;
  validationCompleteBoth: () => void;
}

export const OrderCardModals: React.FC<OrderCardModalsProps> = ({
  picturesUrls,
  showActions,
  selectedImageIndex,
  onCloseModal,
  setSelectedImageIndex,
  showCompleteBothModal = false,
  onCloseCompleteBothModal,
  onCompleteBothSuccess,
  targetStatus = 'Customer Received',
  order,
  validationModal,
  cancellationModal,
  orderNumber,
  cancelling,
  closeValidationModal,
  closeCancellationModal,
  handleCancellationConfirm,
  validationAssignCustomer,
  validationReceivePayment,
  validationCompleteBoth
}) => {
  return (
    <>
      {/* Picture Modal */}
      <PictureSection 
        pictures={picturesUrls}
        showActions={showActions}
        selectedImageIndex={selectedImageIndex}
        onCloseModal={onCloseModal}
        setSelectedImageIndex={setSelectedImageIndex}
      />

      {/* Complete Both Modal */}
      {order && (
        <CompleteBothModal
          open={showCompleteBothModal}
          onClose={onCloseCompleteBothModal || (() => {})}
          order={order}
          onComplete={onCompleteBothSuccess || (() => {})}
          targetStatus={targetStatus}
        />
      )}

      {/* Status Change Validation Modal */}
      <StatusChangeValidationModal
        open={validationModal.open}
        onClose={closeValidationModal}
        missingRequirements={validationModal.missingRequirements}
        onAssignCustomer={validationAssignCustomer}
        onReceivePayment={validationReceivePayment}
        onCompleteBoth={validationCompleteBoth}
        targetStatus={validationModal.statusSelection.displayStatus}
        scenario={validationModal.scenario}
      />

      {/* Cancellation Modal */}
      <CancellationModal
        open={cancellationModal.open}
        onClose={closeCancellationModal}
        onConfirm={handleCancellationConfirm}
        orderNumber={orderNumber}
        loading={cancelling}
      />
    </>
  );
};
