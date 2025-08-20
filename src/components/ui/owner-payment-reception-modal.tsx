import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, DollarSign, User, Receipt, CreditCard, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
}

interface OutstandingOrder {
  id: string;
  order_number: string;
  total_amount: number;
  amount_received: number;
  adjustment_amount: number;
  ready_date: string;
  status: string;
  customer_id: string;
}

interface PaymentMethod {
  id: string;
  name: string;
}

interface OwnerPaymentReceptionModalProps {
  open: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

export const OwnerPaymentReceptionModal = ({
  open,
  onClose,
  onPaymentSuccess
}: OwnerPaymentReceptionModalProps) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [outstandingOrders, setOutstandingOrders] = useState<OutstandingOrder[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<string>('');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (selectedCustomer) {
      fetchOutstandingOrders(selectedCustomer);
    } else {
      setOutstandingOrders([]);
      setSelectedOrder('');
    }
  }, [selectedCustomer]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      // Fetch customers who have outstanding orders
      const { data: customersData } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, phone_number')
        .eq('company_id', profile.company_id)
        .eq('role', 'customer')
        .eq('is_active', true);

      if (customersData) {
        // Filter customers who have outstanding balances
        const customersWithOutstanding = [];
        for (const customer of customersData) {
          const { data: orders } = await supabase
            .from('orders')
            .select('id, total_amount, amount_received, adjustment_amount')
            .eq('customer_id', customer.id)
            .eq('company_id', profile.company_id);

          const hasOutstanding = orders?.some(order => {
            const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
            const received = order.amount_received || 0;
            return totalDue > received;
          });

          if (hasOutstanding) {
            customersWithOutstanding.push(customer);
          }
        }
        setCustomers(customersWithOutstanding);
      }

      // Fetch payment methods
      const { data: paymentMethodsData } = await supabase
        .from('company_payment_methods')
        .select('id, name')
        .eq('company_id', profile.company_id)
        .eq('enabled', true)
        .order('display_order');

      setPaymentMethods(paymentMethodsData || []);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load payment data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOutstandingOrders = async (customerId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number, total_amount, amount_received, adjustment_amount, ready_date, status, customer_id')
        .eq('customer_id', customerId)
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false });

      if (orders) {
        // Filter orders with outstanding balance
        const outstandingOrders = orders.filter(order => {
          const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
          const received = order.amount_received || 0;
          return totalDue > received;
        });
        setOutstandingOrders(outstandingOrders);
      }

    } catch (error) {
      console.error('Error fetching outstanding orders:', error);
    }
  };

  const calculateOutstandingAmount = (order: OutstandingOrder) => {
    const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
    const received = order.amount_received || 0;
    return Math.max(0, totalDue - received);
  };

  const logFinancialOperation = async (
    companyId: string,
    orderId: string,
    customerId: string,
    actionType: string,
    amount: number,
    paymentMethod: string,
    oldValues: any,
    newValues: any,
    notes: string,
    transactionReference: string
  ) => {
    try {
      // Use a direct insert instead of RPC call until types are updated
      const { error } = await supabase
        .from('financial_audit_log' as any)
        .insert({
          company_id: companyId,
          order_id: orderId,
          customer_id: customerId,
          action_type: actionType,
          amount: amount,
          payment_method: paymentMethod,
          old_values: oldValues,
          new_values: newValues,
          performed_by: (await supabase.auth.getUser()).data.user?.id,
          notes: notes,
          transaction_reference: transactionReference
        });

      if (error) {
        console.error('Error logging financial operation:', error);
      }
    } catch (error) {
      console.error('Error in logFinancialOperation:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !paymentAmount || !paymentMethod) {
      toast({
        title: "Missing Information",
        description: "Please select an order, enter payment amount, and choose payment method",
        variant: "destructive"
      });
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive"
      });
      return;
    }

    const selectedOrderData = outstandingOrders.find(o => o.id === selectedOrder);
    if (!selectedOrderData) return;

    const outstandingAmount = calculateOutstandingAmount(selectedOrderData);
    if (amount > outstandingAmount) {
      toast({
        title: "Amount Too High",
        description: `Payment amount cannot exceed outstanding balance of $${outstandingAmount.toFixed(2)}`,
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      // Get current order data for audit logging
      const { data: currentOrder } = await supabase
        .from('orders')
        .select('*')
        .eq('id', selectedOrder)
        .single();

      if (!currentOrder) throw new Error('Order not found');

      const newAmountReceived = (currentOrder.amount_received || 0) + amount;

      // Update the order with new payment
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          amount_received: newAmountReceived,
          payment_method: paymentMethod,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedOrder);

      if (updateError) throw updateError;

      // Log the financial operation
      await logFinancialOperation(
        profile.company_id,
        selectedOrder,
        selectedCustomer,
        'payment_received',
        amount,
        paymentMethod,
        {
          amount_received: currentOrder.amount_received,
          payment_method: currentOrder.payment_method
        },
        {
          amount_received: newAmountReceived,
          payment_method: paymentMethod
        },
        `Payment received: $${amount.toFixed(2)} via ${paymentMethod}${notes ? `. Notes: ${notes}` : ''}`,
        `PMT-${selectedOrderData.order_number}-${Date.now()}`
      );

      toast({
        title: "Payment Recorded",
        description: `Payment of $${amount.toFixed(2)} has been recorded successfully`,
      });

      // Reset form
      setSelectedCustomer('');
      setSelectedOrder('');
      setPaymentAmount('');
      setPaymentMethod('');
      setNotes('');
      
      onPaymentSuccess();
      onClose();

    } catch (error) {
      console.error('Error recording payment:', error);
      toast({
        title: "Error",
        description: "Failed to record payment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedOrderData = outstandingOrders.find(o => o.id === selectedOrder);
  const outstandingAmount = selectedOrderData ? calculateOutstandingAmount(selectedOrderData) : 0;

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3">Loading payment data...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-green-600" />
            Receive Payment
          </DialogTitle>
        </DialogHeader>

        {customers.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No Outstanding Payments</h3>
            <p className="text-gray-600">
              All customers have paid their outstanding balances. Great job!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Selection */}
            <div className="space-y-2">
              <Label htmlFor="customer">Select Customer with Outstanding Balance</Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a customer..." />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        {customer.first_name} {customer.last_name} ({customer.email})
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Outstanding Orders */}
            {selectedCustomer && outstandingOrders.length > 0 && (
              <div className="space-y-2">
                <Label>Outstanding Orders</Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {outstandingOrders.map((order) => {
                    const outstanding = calculateOutstandingAmount(order);
                    return (
                      <Card 
                        key={order.id} 
                        className={`cursor-pointer transition-colors ${selectedOrder === order.id ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
                        onClick={() => setSelectedOrder(order.id)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-gray-500" />
                                <span className="font-medium">{order.order_number}</span>
                                <Badge variant={order.status === 'ready' ? 'default' : 'secondary'}>
                                  {order.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">
                                Total: ${((order.total_amount || 0) + (order.adjustment_amount || 0)).toFixed(2)} | 
                                Received: ${(order.amount_received || 0).toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant="destructive" className="text-lg font-semibold">
                                -${outstanding.toFixed(2)}
                              </Badge>
                              <p className="text-xs text-gray-500 mt-1">Outstanding</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedCustomer && outstandingOrders.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p>This customer has no outstanding orders!</p>
              </div>
            )}

            {/* Payment Details */}
            {selectedOrder && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Payment Details
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Payment Amount ($)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={outstandingAmount}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="0.00"
                    />
                    <p className="text-xs text-gray-600 mt-1">
                      Maximum: ${outstandingAmount.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="method">Payment Method</Label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select method..." />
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
                </div>

                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any notes about this payment..."
                    rows={2}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={!selectedOrder || !paymentAmount || !paymentMethod || isSubmitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? 'Recording...' : 'Record Payment'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
