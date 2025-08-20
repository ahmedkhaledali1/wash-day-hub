
import React from 'react';
import { StatusSelection } from '@/components/ui/status-selector';
import { useStatusChangeValidation } from '@/hooks/useStatusChangeValidation';

interface Order {
  id: string;
  order_number: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
  total_amount: number;
  amount_received: number | null;
}

interface UseOrderCardActionsProps {
  order: Order;
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  onOrderClick: (order: Order) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer?: (orderId: string) => void;
  onReceivePayment?: (orderId: string) => void;
  onShowQRCode?: (orderId: string) => void;
  onDataRefresh?: () => void;
}

export const useOrderCardActions = ({
  order,
  onUpdateStatus,
  onOrderClick,
  onCustomerClick,
  onAssignCustomer,
  onReceivePayment,
  onShowQRCode,
  onDataRefresh
}: UseOrderCardActionsProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = React.useState<number | null>(null);
  const [showCompleteBothModal, setShowCompleteBothModal] = React.useState(false);
  const [targetStatus, setTargetStatus] = React.useState<string>('Customer Received');

  const {
    handleStatusChange,
    validationModal,
    cancellationModal,
    cancelling,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    handleAssignCustomer: validationAssignCustomer,
    handleReceivePayment: validationReceivePayment
  } = useStatusChangeValidation({
    onAssignCustomer,
    onReceivePayment,
    onCompleteBoth: (orderId: string, status: string) => {
      console.log('Opening CompleteBothModal for order:', orderId, 'with status:', status);
      setTargetStatus(status);
      setShowCompleteBothModal(true);
    },
    onStatusUpdate: (orderId: string, statusSelection: StatusSelection) => {
      onUpdateStatus(orderId, statusSelection);
      // Trigger immediate refresh after status update
      if (onDataRefresh) {
        setTimeout(() => {
          onDataRefresh();
        }, 100);
      }
    }
  });

  const handleStatusUpdate = (statusSelection: StatusSelection) => {
    handleStatusChange(order.id, statusSelection, {
      id: order.id,
      customer_id: order.customer?.id || null,
      total_amount: order.total_amount,
      amount_received: order.amount_received,
      customer: order.customer
    });
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-radix-popper-content-wrapper]')) {
      return;
    }
    onOrderClick(order);
  };

  const handleCustomerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (order.customer) {
      onCustomerClick(order.customer.id);
    }
  };

  const handleAssignCustomerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAssignCustomer) {
      onAssignCustomer(order.id);
    }
  };

  const handleReceivePaymentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onReceivePayment) {
      onReceivePayment(order.id);
    }
  };

  const handleShowQRCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShowQRCode) {
      onShowQRCode(order.id);
    }
  };

  const handlePackageClick = (e: React.MouseEvent, hasImages: boolean, showActions: boolean) => {
    e.stopPropagation();
    if (hasImages && showActions) {
      setSelectedImageIndex(0);
    }
  };

  const handleCloseModal = () => {
    setSelectedImageIndex(null);
  };

  const handleCompleteBothSuccess = () => {
    console.log('CompleteBothModal success - refreshing order data immediately');
    setShowCompleteBothModal(false);
    
    // Trigger immediate refresh after successful completion
    if (onDataRefresh) {
      setTimeout(() => {
        onDataRefresh();
      }, 100);
    }
  };

  return {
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
  };
};
