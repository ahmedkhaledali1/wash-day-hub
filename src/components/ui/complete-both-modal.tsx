
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';
import { validateOrderForCompletion } from '@/utils/statusValidation';
import { StatusSelection } from '@/components/ui/status-selector';

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  amount_received: number | null;
  customer_id: string | null;
  customer: any;
}

interface CompleteBothModalProps {
  open: boolean;
  onClose: () => void;
  order: Order | null;
  onComplete: () => void;
  targetStatus: string;
}

interface PaymentMethod {
  id: string;
  name: string;
}

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  email?: string;
}

export const CompleteBothModal: React.FC<CompleteBothModalProps> = ({
  open,
  onClose,
  order,
  onComplete,
  targetStatus
}) => {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Customer assignment states
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSearchLoading, setCustomerSearchLoading] = useState(false);

  if (!order) return null;

  const remainingAmount = order.total_amount - (order.amount_received || 0);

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

  // Fetch customers for assignment
  const fetchCustomers = async (searchQuery = '') => {
    setCustomerSearchLoading(true);
    try {
      let query = supabase
        .from('profiles')
        .select('id, first_name, last_name, phone_number, email')
        .eq('role', 'customer')
        .eq('is_active', true)
        .order('first_name');

      if (searchQuery.trim()) {
        query = query.or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,phone_number.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query.limit(10);
      if (error) throw error;
      
      setCustomers(data || []);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast({
        title: "Error",
        description: "Failed to fetch customers",
        variant: "destructive",
      });
    } finally {
      setCustomerSearchLoading(false);
    }
  };

  const handleCustomerSearch = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 2 || value.length === 0) {
      fetchCustomers(value);
    }
  };

  const assignCustomerToOrder = async (customer: Customer) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ customer_id: customer.id })
        .eq('id', order.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Customer ${customer.first_name} ${customer.last_name} assigned to order`,
      });

      setSelectedCustomer(customer);
      setShowCustomerAssignment(false);
      
      // Update the order object to reflect the customer assignment
      if (order) {
        order.customer_id = customer.id;
        order.customer = customer;
      }
    } catch (error: any) {
      console.error('Error assigning customer:', error);
      toast({
        title: "Error",
        description: "Failed to assign customer to order",
        variant: "destructive",
      });
    }
  };

  const validateBeforeComplete = () => {
    // Validate payment amount
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      toast({
        title: "Invalid Payment Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      });
      return false;
    }

    const amount = parseFloat(paymentAmount);
    if (amount > remainingAmount) {
      toast({
        title: "Payment Amount Too High",
        description: "Payment amount cannot exceed remaining balance",
        variant: "destructive",
      });
      return false;
    }

    // Validate order requirements for Customer Received status
    const orderValidationData = {
      id: order.id,
      customer_id: order.customer_id,
      total_amount: order.total_amount,
      amount_received: (order.amount_received || 0) + amount, // Include the new payment
      customer: order.customer
    };

    const validation = validateOrderForCompletion(orderValidationData);
    
    if (!validation.isValid) {
      toast({
        title: "Order Requirements Not Met",
        description: `Cannot change status to ${targetStatus}: ${validation.missingRequirements.join(', ')}`,
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleComplete = async () => {
    if (!validateBeforeComplete()) {
      return;
    }

    setLoading(true);
    try {
      const amount = parseFloat(paymentAmount);
      const newAmountReceived = (order.amount_received || 0) + amount;
      
      // Update order with payment and status
      const { error } = await supabase
        .from('orders')
        .update({
          amount_received: newAmountReceived,
          payment_method: paymentMethod.toLowerCase(),
          payment_timing: 'pay_later',
          status: targetStatus.toLowerCase().replace(' ', '_'),
          updated_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (error) {
        console.error('Database error:', error);
        throw new Error(`Database update failed: ${error.message}`);
      }

      toast({
        title: "Success",
        description: `Payment of $${amount.toFixed(2)} received and status updated to ${targetStatus}`,
      });

      onComplete();
      onClose();
    } catch (error: any) {
      console.error('Error completing both actions:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to complete actions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (open && order) {
      setPaymentAmount(remainingAmount.toString());
    }
  }, [open, remainingAmount, order]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Payment & Status - {getShortOrderNumber(order.order_number)}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              This will receive payment and update the status to <strong>{targetStatus}</strong> in one step.
            </p>
            {!order.customer_id && (
              <p className="text-sm text-amber-700 mt-2">
                ⚠️ Note: This order has no customer assigned. Consider assigning a customer first.
              </p>
            )}
          </div>

          {/* Customer Assignment Section */}
          {!order.customer_id && !showCustomerAssignment && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-800">No customer assigned</p>
                  <p className="text-xs text-yellow-600">Assign a customer to this order</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowCustomerAssignment(true);
                    fetchCustomers();
                  }}
                  className="flex items-center gap-1"
                >
                  <UserPlus className="h-3 w-3" />
                  Assign Customer
                </Button>
              </div>
            </div>
          )}

          {/* Customer Assignment UI */}
          {showCustomerAssignment && (
            <div className="p-4 border rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium">Assign Customer</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCustomerAssignment(false)}
                >
                  Cancel
                </Button>
              </div>
              
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search customers by name or phone..."
                    value={searchTerm}
                    onChange={(e) => handleCustomerSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                {customerSearchLoading ? (
                  <div className="text-center py-4">
                    <div className="text-sm text-gray-500">Loading customers...</div>
                  </div>
                ) : customers.length > 0 ? (
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {customers.map((customer) => (
                      <div
                        key={customer.id}
                        className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-100"
                        onClick={() => assignCustomerToOrder(customer)}
                      >
                        <div>
                          <div className="font-medium text-sm">
                            {customer.first_name} {customer.last_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {customer.phone_number}
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          Select
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : searchTerm.length >= 2 ? (
                  <div className="text-center py-4">
                    <div className="text-sm text-gray-500">No customers found</div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <div className="text-sm text-gray-500 mb-3">Type at least 2 characters to search</div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        // TODO: Add create new customer functionality
                        toast({
                          title: "Create New Customer",
                          description: "Customer creation functionality coming soon",
                        });
                      }}
                      className="flex items-center gap-1"
                    >
                      <UserPlus className="h-3 w-3" />
                      Create New Customer
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Total Amount:</span>
              <div>${order.total_amount.toFixed(2)}</div>
            </div>
            <div>
              <span className="font-medium">Already Received:</span>
              <div>${(order.amount_received || 0).toFixed(2)}</div>
            </div>
            <div className="col-span-2">
              <span className="font-medium">Remaining Balance:</span>
              <div className="text-lg font-bold text-red-600">${remainingAmount.toFixed(2)}</div>
            </div>
          </div>
          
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
        </div>
        
        <div className="flex justify-end space-x-2 mt-6">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleComplete} disabled={loading}>
            {loading ? 'Processing...' : 'Complete Both Actions'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
