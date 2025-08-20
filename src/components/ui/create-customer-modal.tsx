
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { toast } from '@/hooks/use-toast';

interface CreateCustomerModalProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  orderNumber: string;
  onCustomerCreated: () => void;
}

export const CreateCustomerModal: React.FC<CreateCustomerModalProps> = ({
  open,
  onClose,
  orderId,
  orderNumber,
  onCustomerCreated
}) => {
  const { profile } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });
  const [creating, setCreating] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Only allow numbers
    const numbersOnly = value.replace(/\D/g, '');
    
    // Don't allow any input if it doesn't start with "07"
    if (numbersOnly.length > 0 && !numbersOnly.startsWith('07')) {
      return; // Don't update the input
    }
    
    // Don't allow input if we have 3 digits and the third isn't 7, 8, or 9
    if (numbersOnly.length >= 3) {
      const thirdDigit = numbersOnly[2];
      if (thirdDigit !== '7' && thirdDigit !== '8' && thirdDigit !== '9') {
        return; // Don't update the input
      }
    }
    
    // Maximum 10 digits
    if (numbersOnly.length > 10) {
      return; // Don't allow more than 10 digits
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
    // Check if it's exactly 10 digits
    if (phone.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return false;
    }

    // Check if it contains only numbers
    if (!/^\d+$/.test(phone)) {
      setPhoneError('Phone number must contain only numbers');
      return false;
    }

    // Check if it starts with 079, 078, or 077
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

    // Validate phone number
    if (!validatePhoneNumber(formData.phoneNumber)) {
      return;
    }

    setCreating(true);
    try {
      console.log('Creating customer with data:', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        companyId: profile.company_id
      });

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

      // Generate a temporary UUID for the customer profile
      const tempCustomerId = crypto.randomUUID();
      
      // Create customer profile with temporary ID
      const { data: customer, error: customerError } = await supabase
        .from('profiles')
        .insert({
          id: tempCustomerId,
          company_id: profile.company_id,
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: `temp_${tempCustomerId}@temp.com`, // Temporary email since it's required
          phone_number: formData.phoneNumber,
          role: 'customer'
        })
        .select()
        .single();

      if (customerError) {
        console.error('Customer creation error:', customerError);
        throw new Error(`Failed to create customer: ${customerError.message}`);
      }

      console.log('Customer created successfully:', customer);

      // Assign customer to order
      const { error: assignError } = await supabase
        .from('orders')
        .update({ 
          customer_id: customer.id, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', orderId)
        .eq('company_id', profile.company_id); // Extra security check

      if (assignError) {
        console.error('Order assignment error:', assignError);
        throw new Error(`Failed to assign customer to order: ${assignError.message}`);
      }

      console.log('Customer assigned to order successfully');

      toast({
        title: "Success",
        description: `Customer ${formData.firstName} ${formData.lastName} created and assigned to order ${orderNumber}`,
      });

      onCustomerCreated();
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

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      phoneNumber: ''
    });
    setPhoneError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Customer for Order #{orderNumber}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                placeholder="John"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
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
              onClick={handleClose}
              className="flex-1"
              disabled={creating}
            >
              Cancel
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
};
