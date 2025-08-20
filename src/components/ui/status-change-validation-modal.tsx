
import React from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { UserPlus, CreditCard } from 'lucide-react';

interface StatusChangeValidationModalProps {
  open: boolean;
  onClose: () => void;
  missingRequirements: string[];
  onAssignCustomer: () => void;
  onReceivePayment: () => void;
  onCompleteBoth?: () => void;
  targetStatus: string;
  scenario?: 'direct_change' | 'payment_only' | 'customer_only' | 'both_required';
}

export const StatusChangeValidationModal: React.FC<StatusChangeValidationModalProps> = ({
  open,
  onClose,
  missingRequirements,
  onAssignCustomer,
  onReceivePayment,
  targetStatus,
  scenario = 'both_required'
}) => {
  const hasCustomerIssue = missingRequirements.some(req => req.includes('Customer'));
  const hasPaymentIssue = missingRequirements.some(req => req.includes('Payment'));

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cannot Change Status to {targetStatus}</AlertDialogTitle>
          <AlertDialogDescription>
            The following requirements must be met before changing the status:
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="space-y-3 my-4">
          {missingRequirements.map((requirement, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-yellow-500 flex-shrink-0" />
              <span className="text-sm text-yellow-800">{requirement}</span>
            </div>
          ))}
        </div>

        <AlertDialogFooter className="flex flex-col gap-2 sm:flex-row">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          
          {/* Show specific action buttons based on scenario */}
          {hasCustomerIssue && scenario === 'customer_only' && (
            <Button
              onClick={() => {
                onClose();
                onAssignCustomer();
              }}
              className="flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" />
              Assign Customer
            </Button>
          )}
          
          {hasPaymentIssue && scenario === 'payment_only' && (
            <Button
              onClick={() => {
                onClose();
                onReceivePayment();
              }}
              className="flex items-center gap-2"
            >
              <CreditCard className="h-4 w-4" />
              Settle Payment
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
