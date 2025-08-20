
import { useState } from 'react';
import { useStatusChangeValidation } from '@/hooks/useStatusChangeValidation';
import { StatusSelection } from '@/components/ui/status-selector';

interface UseDetailedOrderModalsProps {
  order: {
    id: string;
    customer?: { id: string; first_name: string; last_name: string; phone_number: string; email?: string } | null;
    total_amount: number;
    amount_received: number | null;
  };
  onAssignCustomer?: (orderId: string) => void;
  onReceivePayment?: (orderId: string, orderData: any) => void;
  onUpdateStatus?: (orderId: string, statusSelection: StatusSelection) => void;
  onCustomerAssigned?: () => void;
}

export const useDetailedOrderModals = ({
  order,
  onAssignCustomer,
  onReceivePayment,
  onUpdateStatus,
  onCustomerAssigned
}: UseDetailedOrderModalsProps) => {
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);
  const [showQRCodeModal, setShowQRCodeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCompleteBothModal, setShowCompleteBothModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState<string>('Customer Received');

  const {
    handleStatusChange,
    validationModal,
    cancellationModal,
    cancelling,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    handleAssignCustomer: handleValidationAssignCustomer,
    handleReceivePayment: handleValidationReceivePayment
  } = useStatusChangeValidation({
    onAssignCustomer: (orderId: string) => {
      console.log('onAssignCustomer called for order:', orderId);
      if (onAssignCustomer) {
        onAssignCustomer(orderId);
      }
      setShowCustomerAssignment(true);
    },
    onReceivePayment: (orderId: string) => {
      console.log('onReceivePayment called for order:', orderId);
      if (onReceivePayment && order) {
        onReceivePayment(orderId, order);
      }
      setShowPaymentModal(true);
    },
    onCompleteBoth: (orderId: string, status: string) => {
      console.log('onCompleteBoth called for order:', orderId, 'with status:', status);
      setTargetStatus(status);
      setShowCompleteBothModal(true);
    },
    onStatusUpdate: onUpdateStatus || (() => {})
  });

  const handleStatusUpdate = (statusSelection: StatusSelection) => {
    const orderData = {
      id: order.id,
      customer_id: order.customer?.id || null,
      total_amount: order.total_amount,
      amount_received: order.amount_received,
      customer: order.customer
    };

    // Let useStatusChangeValidation handle all the logic including Scenario 4
    handleStatusChange(order.id, statusSelection, orderData);
  };

  const handleAssignCustomer = () => {
    if (onAssignCustomer) {
      onAssignCustomer(order.id);
    }
    setShowCustomerAssignment(true);
  };

  const handleReceivePayment = () => {
    if (onReceivePayment) {
      onReceivePayment(order.id, order);
    }
    setShowPaymentModal(true);
  };

  const handleCustomerAssignmentSuccess = () => {
    console.log('Customer assignment success - triggering refresh');
    setShowCustomerAssignment(false);
    if (onCustomerAssigned) {
      onCustomerAssigned();
    }
  };

  const handlePaymentSuccess = () => {
    console.log('Payment success - triggering refresh');
    setShowPaymentModal(false);
    if (onCustomerAssigned) {
      onCustomerAssigned();
    }
  };

  const handleCompleteBothSuccess = () => {
    console.log('Complete both modal success - triggering refresh');
    setShowCompleteBothModal(false);
    // Trigger refresh immediately after closing modal
    if (onCustomerAssigned) {
      onCustomerAssigned();
    }
  };

  const handleCompleteBoth = () => {
    setShowCompleteBothModal(true);
  };

  return {
    // Modal states
    showCustomerAssignment,
    showQRCodeModal,
    showPaymentModal,
    showCompleteBothModal,
    validationModal,
    cancellationModal,
    cancelling,
    targetStatus,
    
    // Modal setters
    setShowCustomerAssignment,
    setShowQRCodeModal,
    setShowPaymentModal,
    setShowCompleteBothModal,
    
    // Modal handlers
    handleStatusUpdate,
    handleAssignCustomer,
    handleReceivePayment,
    handleCustomerAssignmentComplete: handleCustomerAssignmentSuccess,
    handlePaymentSuccess,
    handleCompleteBothSuccess,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    handleValidationAssignCustomer,
    handleValidationReceivePayment,
    handleCompleteBoth
  };
};
