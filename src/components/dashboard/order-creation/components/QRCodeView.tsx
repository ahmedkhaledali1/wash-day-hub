
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Search, User, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { toast } from '@/hooks/use-toast';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  email: string;
}

interface QRCodeViewProps {
  orderData: {
    items: any[];
    adjustment: number;
    pictures: File[];
    paymentMethod: string;
    readyDate: Date | null;
    createdOrder?: any;
    qrCodeUrl?: string;
  };
  total: number;
  onBack: () => void;
  onNext: () => void;
}

export const QRCodeView: React.FC<QRCodeViewProps> = ({
  orderData,
  total,
  onBack,
  onNext
}) => {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });
  const [creating, setCreating] = useState(false);
  const [phoneError, setPhoneError] = useState('');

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
        .eq('id', orderData.createdOrder?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Customer assigned to order successfully",
      });

      onNext();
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

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Only allow numbers
    const numbersOnly = value.replace(/\D/g, '');
    
    // Maximum 10 digits
    if (numbersOnly.length <= 10) {
      // Allow progressive typing for valid Jordanian numbers
      if (numbersOnly.length === 0) {
        // Empty input is allowed
        setCreateFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
        setPhoneError('');
      } else if (numbersOnly.length === 1) {
        // First digit must be 0
        if (numbersOnly === '0') {
          setCreateFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
          setPhoneError('');
        } else {
          setPhoneError('Phone number must start with 0');
        }
      } else if (numbersOnly.length === 2) {
        // Second digit must be 7 (for 07x pattern)
        if (numbersOnly === '07') {
          setCreateFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
          setPhoneError('');
        } else if (numbersOnly.startsWith('0')) {
          setPhoneError('Second digit must be 7 (079, 078, or 077)');
        }
      } else if (numbersOnly.length === 3) {
        // Third digit must be 7, 8, or 9
        const thirdDigit = numbersOnly[2];
        if (numbersOnly.startsWith('07') && ['7', '8', '9'].includes(thirdDigit)) {
          setCreateFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
          setPhoneError('');
        } else if (numbersOnly.startsWith('07')) {
          setPhoneError('Third digit must be 7, 8, or 9');
        }
      } else if (numbersOnly.length > 3) {
        // For longer inputs, check if it follows the 079/078/077 pattern
        if (numbersOnly.startsWith('079') || numbersOnly.startsWith('078') || numbersOnly.startsWith('077')) {
          setCreateFormData(prev => ({ ...prev, phoneNumber: numbersOnly }));
          
          if (numbersOnly.length < 10) {
            setPhoneError('Phone number must be exactly 10 digits');
          } else if (numbersOnly.length === 10) {
            setPhoneError('');
          }
        }
      }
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
    
    if (!createFormData.firstName || !createFormData.lastName || !createFormData.phoneNumber) {
      toast({
        title: "Validation Error",
        description: "First name, last name, and phone number are required",
        variant: "destructive",
      });
      return;
    }

    if (!validatePhoneNumber(createFormData.phoneNumber)) {
      return;
    }

    setCreating(true);
    try {
      // Check if customer already exists with this phone number
      const { data: existingCustomer } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .eq('phone_number', createFormData.phoneNumber)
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

      // Create customer profile - using service role for RLS bypass
      const { data: customerId, error: customerError } = await supabase.rpc('create_customer_profile', {
        p_company_id: profile.company_id,
        p_first_name: createFormData.firstName,
        p_last_name: createFormData.lastName,
        p_phone_number: createFormData.phoneNumber,
        p_email: `customer_${Date.now()}@temp.com`
      });

      if (customerError) {
        console.error('Customer creation error:', customerError);
        throw new Error(`Failed to create customer: ${customerError.message}`);
      }

      if (!customerId) {
        throw new Error('Failed to create customer - no ID returned');
      }

      // Assign customer to order
      const { error: assignError } = await supabase
        .from('orders')
        .update({ 
          customer_id: customerId, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', orderData.createdOrder?.id)
        .eq('company_id', profile.company_id);

      if (assignError) {
        console.error('Order assignment error:', assignError);
        throw new Error(`Failed to assign customer to order: ${assignError.message}`);
      }

      toast({
        title: "Success",
        description: `Customer ${createFormData.firstName} ${createFormData.lastName} created and assigned to order ${orderData.createdOrder?.order_number}`,
      });

      onNext();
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
    fetchCustomers();
  }, [profile?.company_id]);

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Order Created Successfully</h1>
        </div>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Success Message */}
          <div className="text-center py-6">
            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg inline-block mb-4">
              Order #{orderData.createdOrder?.order_number} Created Successfully
            </div>
            <p className="text-gray-600">Total: ${orderData.createdOrder?.total_amount}</p>
          </div>

          {/* Customer Assignment Section */}
          <div className="border rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5" />
              Assign Customer to Order
            </h3>

            {!showCreateForm ? (
              <>
                {/* Search Bar */}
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
                        <div className="flex-1">
                          <div className="font-medium">
                            {customer.first_name} {customer.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{customer.email}</div>
                          {customer.phone_number && (
                            <div className="text-sm text-gray-500">{customer.phone_number}</div>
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
                        >
                          Assign
                        </Button>
                      </div>
                    ))
                  )}
                </div>

                {/* Create New Customer Button */}
                <Button
                  variant="default"
                  className="w-full flex items-center gap-2"
                  onClick={() => setShowCreateForm(true)}
                >
                  <Plus className="h-4 w-4" />
                  Create New Customer
                </Button>
              </>
            ) : (
              /* Create Customer Form */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Create New Customer</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Back to Search
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={createFormData.firstName}
                      onChange={(e) => setCreateFormData(prev => ({ ...prev, firstName: e.target.value }))}
                      placeholder="John"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={createFormData.lastName}
                      onChange={(e) => setCreateFormData(prev => ({ ...prev, lastName: e.target.value }))}
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number *</Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={createFormData.phoneNumber}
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

                <Button
                  onClick={createAndAssignCustomer}
                  className="w-full flex items-center gap-2"
                  disabled={creating || !createFormData.firstName || !createFormData.lastName || !createFormData.phoneNumber || phoneError !== ''}
                >
                  <User className="h-4 w-4" />
                  {creating ? 'Creating...' : 'Create & Assign Customer'}
                </Button>
              </div>
            )}
          </div>

          {/* Order Details */}
          <div className="space-y-4">
            <h4 className="font-semibold">Order Details</h4>
            <div className="space-y-2">
              {orderData.items.map((item, index) => (
                <div key={index} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{item.name} ({item.quantity})</p>
                    <p className="text-sm text-gray-500">{item.service}</p>
                  </div>
                  <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {orderData.adjustment !== 0 && (
              <div className="flex justify-between items-start border-t pt-2">
                <div>
                  <p className="font-medium">Adjustment</p>
                </div>
                <span className="font-medium">${orderData.adjustment.toFixed(2)}</span>
              </div>
            )}

            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="capitalize">{orderData.paymentMethod || 'Not specified'}</span>
              </div>
              <div className="flex justify-between">
                <span>Ready Date</span>
                <span>{orderData.readyDate ? orderData.readyDate.toLocaleDateString() : 'Not specified'}</span>
              </div>
            </div>
          </div>

          {/* Extra spacing for scrolling */}
          <div className="h-20"></div>
        </div>
      </ScrollArea>

      {/* Fixed Bottom Button - Skip Assignment Option */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex-shrink-0">
        <Button 
          onClick={onNext}
          variant="outline"
          className="w-full h-12 text-gray-600 border-gray-300"
        >
          Skip Customer Assignment for Now
        </Button>
      </div>
    </div>
  );
};
