
import { useState } from 'react';
import { StatusSelection } from '@/components/ui/status-selector';
import { validateOrderForCompletion, getStatusRequiresValidation, OrderValidationData } from '@/utils/statusValidation';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UseStatusChangeValidationProps {
  onAssignCustomer?: (orderId: string) => void;
  onReceivePayment?: (orderId: string) => void;
  onCompleteBoth?: (orderId: string, targetStatus: string) => void;
  onStatusUpdate: (orderId: string, statusSelection: StatusSelection) => void;
}

export const useStatusChangeValidation = ({
  onAssignCustomer,
  onReceivePayment,
  onCompleteBoth,
  onStatusUpdate
}: UseStatusChangeValidationProps) => {
  const [validationModal, setValidationModal] = useState<{
    open: boolean;
    orderId: string;
    statusSelection: StatusSelection;
    missingRequirements: string[];
    scenario: 'direct_change' | 'payment_only' | 'customer_only' | 'both_required';
  }>({
    open: false,
    orderId: '',
    statusSelection: { primaryStatus: '', displayStatus: '' },
    missingRequirements: [],
    scenario: 'direct_change'
  });

  const [cancellationModal, setCancellationModal] = useState<{
    open: boolean;
    orderId: string;
    orderNumber: string;
    statusSelection: StatusSelection;
  }>({
    open: false,
    orderId: '',
    orderNumber: '',
    statusSelection: { primaryStatus: '', displayStatus: '' }
  });

  const [cancelling, setCancelling] = useState(false);
  const { toast } = useToast();

  const handleStatusChange = async (orderId: string, statusSelection: StatusSelection, orderData: OrderValidationData) => {
    const targetStatus = statusSelection.displayStatus.toLowerCase();
    
    // Check if this status requires validation
    if (!getStatusRequiresValidation(targetStatus)) {
      // No validation needed, proceed with status change
      onStatusUpdate(orderId, statusSelection);
      return;
    }

    // Handle cancellation
    if (targetStatus === 'cancelled' || targetStatus === 'canceled') {
      setCancellationModal({
        open: true,
        orderId,
        orderNumber: orderData.id, // Will be replaced with actual order number
        statusSelection
      });
      return;
    }

    // Handle customer received validation
    if (targetStatus === 'customer_received' || targetStatus === 'customer received') {
      const validation = validateOrderForCompletion(orderData);
      
      if (validation.isValid) {
        // Scenario 1: All requirements met, change status immediately
        onStatusUpdate(orderId, statusSelection);
        return;
      }

      // Special handling for Scenario 4: Both customer and payment missing
      if (validation.scenario === 'both_required' && onCompleteBoth) {
        console.log('Scenario 4 detected - calling onCompleteBoth callback');
        onCompleteBoth(orderId, statusSelection.displayStatus);
        return;
      }

      // For scenarios 2 and 3, show validation modal
      setValidationModal({
        open: true,
        orderId,
        statusSelection,
        missingRequirements: validation.missingRequirements,
        scenario: validation.scenario
      });
    }
  };

  const handleCancellationConfirm = async (reason: string, attachments: string[]) => {
    setCancelling(true);
    
    try {
      // Update the order with cancellation details
      const { error } = await supabase
        .from('orders')
        .update({
          status: cancellationModal.statusSelection.displayStatus,
          cancellation_reason: reason,
          cancellation_attachments: attachments.length > 0 ? attachments : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', cancellationModal.orderId);

      if (error) throw error;

      toast({
        title: "Order Cancelled",
        description: "Order has been cancelled successfully",
      });

      // Close modal and trigger refresh
      setCancellationModal({ open: false, orderId: '', orderNumber: '', statusSelection: { primaryStatus: '', displayStatus: '' } });
      
      // Call the original status update to refresh the UI
      onStatusUpdate(cancellationModal.orderId, cancellationModal.statusSelection);
      
    } catch (error: any) {
      console.error('Error cancelling order:', error);
      toast({
        title: "Error",
        description: "Failed to cancel order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setCancelling(false);
    }
  };

  const closeValidationModal = () => {
    setValidationModal({ 
      open: false, 
      orderId: '', 
      statusSelection: { primaryStatus: '', displayStatus: '' }, 
      missingRequirements: [],
      scenario: 'direct_change'
    });
  };

  const closeCancellationModal = () => {
    setCancellationModal({ open: false, orderId: '', orderNumber: '', statusSelection: { primaryStatus: '', displayStatus: '' } });
  };

  const handleAssignCustomer = () => {
    if (onAssignCustomer) {
      onAssignCustomer(validationModal.orderId);
    }
    closeValidationModal();
  };

  const handleReceivePayment = () => {
    if (onReceivePayment) {
      onReceivePayment(validationModal.orderId);
    }
    closeValidationModal();
  };

  return {
    handleStatusChange,
    validationModal,
    cancellationModal,
    cancelling,
    closeValidationModal,
    closeCancellationModal,
    handleCancellationConfirm,
    handleAssignCustomer,
    handleReceivePayment
  };
};
