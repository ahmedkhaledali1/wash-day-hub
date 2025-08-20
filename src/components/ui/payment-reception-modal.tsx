
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';

interface PaymentReceptionModalProps {
  open: boolean;
  onClose: () => void;
  order: {
    id: string;
    order_number: string;
    total_amount: number;
    amount_received: number | null;
    adjustment_amount?: number | null;
    customer?: {
      id: string;
      first_name: string;
      last_name: string;
      phone_number: string;
    } | null;
  } | null;
  onPaymentSuccess: () => void;
}

interface PaymentMethod {
  id: string;
  name: string;
}

export const PaymentReceptionModal: React.FC<PaymentReceptionModalProps> = ({
  open,
  onClose,
  order,
  onPaymentSuccess
}) => {
  // Early return BEFORE any hooks to avoid hook rule violations
  if (!order) {
    return null;
  }

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);

  const totalAmount = (order.total_amount || 0) + (order.adjustment_amount || 0);
  const remainingAmount = totalAmount - (order.amount_received || 0);
  const hasCustomer = !!order.customer;
  const isFullyPaid = remainingAmount <= 0;

  // Fetch company payment methods
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const { data, error } = await supabase
          .from('company_payment_methods')
          .select('id, name')
          .eq('enabled', true)
          .order('display_order');

        if (error) throw error;
        
        setPaymentMethods(data || []);
        // Set default payment method if available
        if (data && data.length > 0) {
          setPaymentMethod(data[0].name);
        }
      } catch (error) {
        console.error('Error fetching payment methods:', error);
        // Fallback to default payment methods
        setPaymentMethods([
          { id: 'cash', name: 'Cash' },
          { id: 'card', name: 'Card' },
          { id: 'online', name: 'Online' }
        ]);
        setPaymentMethod('Cash');
      }
    };

    if (open) {
      fetchPaymentMethods();
    }
  }, [open]);

  const handlePayment = async () => {
    if (isFullyPaid) {
      toast({
        title: "Payment Not Required",
        description: "This order has been fully paid. No additional payment is needed.",
        variant: "destructive",
      });
      return;
    }

    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (amount > remainingAmount) {
      toast({
        title: "Error",
        description: `Payment amount cannot exceed remaining balance of $${remainingAmount.toFixed(2)}`,
        variant: "destructive",
      });
      return;
    }

    if (!paymentMethod) {
      toast({
        title: "Error",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const newAmountReceived = (order.amount_received || 0) + amount;
      
      const { error } = await supabase
        .from('orders')
        .update({
          amount_received: newAmountReceived,
          payment_method: paymentMethod.toLowerCase(),
          payment_timing: 'pay_later'
        })
        .eq('id', order.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Payment of $${amount.toFixed(2)} received successfully`,
      });

      onPaymentSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error processing payment:', error);
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerAssigned = () => {
    setShowCustomerAssignment(false);
    onPaymentSuccess(); // Refresh the order data
  };

  React.useEffect(() => {
    if (open && order && !isFullyPaid) {
      setPaymentAmount(remainingAmount.toString());
    }
  }, [open, remainingAmount, order, isFullyPaid]);

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Receive Payment - {getShortOrderNumber(order.order_number)}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Payment Status Alert */}
            {isFullyPaid ? (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Order Fully Paid</p>
                    <p className="text-xs text-green-600">This order has been completely paid. No additional payment is required.</p>
                  </div>
                </div>
              </div>
            ) : remainingAmount > 0 ? (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Outstanding Balance</p>
                    <p className="text-xs text-yellow-600">Customer owes ${remainingAmount.toFixed(2)} for this order</p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Customer Assignment Alert */}
            {!hasCustomer && !isFullyPaid && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-800">No customer assigned</p>
                    <p className="text-xs text-blue-600">Consider assigning a customer to this order</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCustomerAssignment(true)}
                    className="flex items-center gap-1"
                  >
                    <UserPlus className="h-3 w-3" />
                    Assign
                  </Button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Total Amount:</span>
                <div>${totalAmount.toFixed(2)}</div>
              </div>
              <div>
                <span className="font-medium">Already Received:</span>
                <div>${(order.amount_received || 0).toFixed(2)}</div>
              </div>
              <div className="col-span-2">
                <span className="font-medium">Remaining Balance:</span>
                <div className={`text-lg font-bold ${isFullyPaid ? 'text-green-600' : 'text-red-600'}`}>
                  ${remainingAmount.toFixed(2)}
                </div>
              </div>
            </div>
            
            {!isFullyPaid && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="payment-amount">Payment Amount</Label>
                  <Input
                    id="payment-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    max={remainingAmount}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Enter payment amount"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="payment-method">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map((method) => (
                        <SelectItem key={method.id} value={method.name}>
                          {method.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
          
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              {isFullyPaid ? 'Close' : 'Cancel'}
            </Button>
            {!isFullyPaid && (
              <Button onClick={handlePayment} disabled={loading}>
                {loading ? 'Processing...' : 'Receive Payment'}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Customer Assignment Modal */}
      <CustomerAssignmentModal
        open={showCustomerAssignment}
        onClose={() => setShowCustomerAssignment(false)}
        orderId={order.id}
        orderNumber={order.order_number}
        onCustomerAssigned={handleCustomerAssigned}
        onCreateNewCustomer={() => setShowCustomerAssignment(false)}
      />
    </>
  );
};
