import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Search, User, Plus, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { toast } from '@/hooks/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  email: string;
}

interface CustomerAssignmentModalProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  orderNumber: string;
  onCustomerAssigned: () => void;
  onCreateNewCustomer: () => void;
}

export const CustomerAssignmentModal: React.FC<CustomerAssignmentModalProps> = ({
  open,
  onClose,
  orderId,
  orderNumber,
  onCustomerAssigned,
  onCreateNewCustomer
}) => {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });
  const [creating, setCreating] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Only allow numbers
    const numbersOnly = value.replace(/\D/g, '');
    
    // Don't allow any input if it doesn't start with "07"
    if (numbersOnly.length > 0 && !numbersOnly.startsWith('07')) {
      return;
    }
    
    // Don't allow input if we have 3 digits and the third isn't 7, 8, or 9
    if (numbersOnly.length >= 3) {
      const thirdDigit = numbersOnly[2];
      if (thirdDigit !== '7' && thirdDigit !== '8' && thirdDigit !== '9') {
        return;
      }
    }
    
    // Maximum 10 digits
    if (numbersOnly.length > 10) {
      return;
    }
    
    setFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
    
    // Validate as user types
    if (numbersOnly.length === 0) {
      setPhoneError('');
    } else if (numbersOnly.length < 10) {
      setPhoneError('Phone number must be exactly 10 digits');
    } else if (numbersOnly.length === 10) {
      setPhoneError('');
    }
  };

  const validatePhoneNumber = (phone: string): boolean => {
    if (phone.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return false;
    }

    if (!/^\d+$/.test(phone)) {
      setPhoneError('Phone number must contain only numbers');
      return false;
    }

    if (!phone.startsWith('079') && !phone.startsWith('078') && !phone.startsWith('077')) {
      setPhoneError('Phone number must start with 079, 078, or 077');
      return false;
    }

    return true;
  };

  const createAndAssignCustomer = async () => {
    if (!profile?.company_id) {
      toast({
        title: "Error",
        description: "Company information not found",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.firstName || !formData.lastName || !formData.phoneNumber) {
      toast({
        title: "Validation Error",
        description: "First name, last name, and phone number are required",
        variant: "destructive",
      });
      return;
    }

    if (!validatePhoneNumber(formData.phoneNumber)) {
      return;
    }

    setCreating(true);
    try {
      // Check if customer already exists with this phone number
      const { data: existingCustomer } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .eq('phone_number', formData.phoneNumber)
        .eq('company_id', profile.company_id)
        .eq('role', 'customer')
        .maybeSingle();

      if (existingCustomer) {
        toast({
          title: "Customer Exists",
          description: `Customer ${existingCustomer.first_name} ${existingCustomer.last_name} already exists with this phone number`,
          variant: "destructive",
        });
        return;
      }

      // Use the database function to create customer
      const { data: customerId, error: customerError } = await supabase
        .rpc('create_customer_profile', {
          p_company_id: profile.company_id,
          p_first_name: formData.firstName,
          p_last_name: formData.lastName,
          p_phone_number: formData.phoneNumber,
          p_email: `temp_${Date.now()}@temp.com`
        });

      if (customerError) {
        console.error('Customer creation error:', customerError);
        throw new Error(`Failed to create customer: ${customerError.message}`);
      }

      // Assign customer to order
      const { error: assignError } = await supabase
        .from('orders')
        .update({ 
          customer_id: customerId, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', orderId)
        .eq('company_id', profile.company_id);

      if (assignError) {
        console.error('Order assignment error:', assignError);
        throw new Error(`Failed to assign customer to order: ${assignError.message}`);
      }

      toast({
        title: "Success",
        description: `Customer ${formData.firstName} ${formData.lastName} created and assigned to order ${getShortOrderNumber(orderNumber)}`,
      });

      onCustomerAssigned();
      onClose();
    } catch (error: any) {
      console.error('Error creating customer:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create and assign customer",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const fetchCustomers = async () => {
    if (!profile?.company_id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, phone_number, email')
        .eq('company_id', profile.company_id)
        .eq('role', 'customer')
        .eq('is_active', true)
        .order('first_name');

      if (error) throw error;
      setCustomers(data || []);
    } catch (error: any) {
      console.error('Error fetching customers:', error);
      toast({
        title: "Error",
        description: "Failed to load customers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const assignCustomer = async (customerId: string) => {
    setAssigning(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ customer_id: customerId, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Customer assigned to order successfully",
      });

      onCustomerAssigned();
      onClose();
    } catch (error: any) {
      console.error('Error assigning customer:', error);
      toast({
        title: "Error",
        description: "Failed to assign customer",
        variant: "destructive",
      });
    } finally {
      setAssigning(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      phoneNumber: ''
    });
    setPhoneError('');
    setShowCreateForm(false);
  };

  const handleClose = () => {
    resetForm();
    setSearchTerm('');
    onClose();
  };

  const filteredCustomers = customers.filter(customer => {
    const searchLower = searchTerm.toLowerCase();
    const fullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();
    const email = customer.email.toLowerCase();
    const phone = customer.phone_number?.toLowerCase() || '';
    
    return fullName.includes(searchLower) || 
           email.includes(searchLower) || 
           phone.includes(searchLower);
  });

  useEffect(() => {
    if (open) {
      fetchCustomers();
    }
  }, [open, profile?.company_id]);

  if (showCreateForm) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="w-full max-w-md mx-auto max-h-[85vh] p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Plus className="h-5 w-5" />
              Create New Customer for Order {getShortOrderNumber(orderNumber)}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number *</Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={handlePhoneChange}
                placeholder="0791234567"
                maxLength={10}
              />
              {phoneError && (
                <p className="text-sm text-destructive">{phoneError}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Must start with 079, 078, or 077 and be exactly 10 digits
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 flex items-center gap-2"
                disabled={creating}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Search
              </Button>
              <Button
                onClick={createAndAssignCustomer}
                className="flex-1 flex items-center gap-2"
                disabled={creating || !formData.firstName || !formData.lastName || !formData.phoneNumber || phoneError !== ''}
              >
                <User className="h-4 w-4" />
                {creating ? 'Creating...' : 'Create & Assign'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md mx-auto max-h-[85vh] p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <User className="h-5 w-5" />
            Customer Assignment for Order {getShortOrderNumber(orderNumber)}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search existing customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Customer List */}
          <div className="max-h-60 overflow-y-auto space-y-2">
            {loading ? (
              <div className="text-center py-4 text-gray-500">Loading customers...</div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                {searchTerm ? 'No customers found matching your search' : 'No existing customers found'}
              </div>
            ) : (
              filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer flex items-center justify-between"
                  onClick={() => assignCustomer(customer.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {customer.first_name} {customer.last_name}
                    </div>
                    <div className="text-sm text-gray-500 truncate">{customer.email}</div>
                    {customer.phone_number && (
                      <div className="text-sm text-gray-500 truncate">{customer.phone_number}</div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={assigning}
                    onClick={(e) => {
                      e.stopPropagation();
                      assignCustomer(customer.id);
                    }}
                    className="ml-2 shrink-0"
                  >
                    Assign
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Create New Customer Button */}
          <div className="border-t pt-4">
            <Button
              variant="default"
              className="w-full flex items-center gap-2"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="h-4 w-4" />
              Create New Customer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
