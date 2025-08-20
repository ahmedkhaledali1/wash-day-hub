
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { CreditCard, Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

interface PaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
  editable: boolean;
  display_order: number;
}

const PaymentMethodsSection: React.FC = () => {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      fetchPaymentMethods();
    }
  }, [profile?.company_id]);

  const fetchPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('company_payment_methods')
        .select('*')
        .eq('company_id', profile?.company_id)
        .order('display_order');

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      toast({
        title: "Error",
        description: "Failed to load payment methods",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePaymentMethod = async (id: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('company_payment_methods')
        .update({ enabled })
        .eq('id', id);

      if (error) throw error;

      setPaymentMethods(prev => 
        prev.map(method => 
          method.id === id ? { ...method, enabled } : method
        )
      );
      
      toast({
        title: "Payment Method Updated",
        description: "Payment method status has been changed"
      });
    } catch (error) {
      console.error('Error updating payment method:', error);
      toast({
        title: "Error",
        description: "Failed to update payment method",
        variant: "destructive"
      });
    }
  };

  const addPaymentMethod = async () => {
    try {
      const { data, error } = await supabase
        .from('company_payment_methods')
        .insert({
          company_id: profile?.company_id,
          name: 'New Payment Method',
          enabled: true,
          editable: true,
          display_order: Math.max(...paymentMethods.map(m => m.display_order), 0) + 1
        })
        .select()
        .single();

      if (error) throw error;

      setPaymentMethods(prev => [...prev, data]);
      toast({
        title: "Payment Method Added",
        description: "New payment method has been created"
      });
    } catch (error) {
      console.error('Error adding payment method:', error);
      toast({
        title: "Error",
        description: "Failed to add payment method",
        variant: "destructive"
      });
    }
  };

  const removePaymentMethod = async (id: string) => {
    try {
      const { error } = await supabase
        .from('company_payment_methods')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setPaymentMethods(prev => prev.filter(method => method.id !== id));
      toast({
        title: "Payment Method Removed",
        description: "Payment method has been deleted"
      });
    } catch (error) {
      console.error('Error removing payment method:', error);
      toast({
        title: "Error",
        description: "Failed to remove payment method",
        variant: "destructive"
      });
    }
  };

  const updatePaymentMethodName = async (id: string, name: string) => {
    try {
      const { error } = await supabase
        .from('company_payment_methods')
        .update({ name })
        .eq('id', id);

      if (error) throw error;

      setPaymentMethods(prev => 
        prev.map(method => 
          method.id === id ? { ...method, name } : method
        )
      );
    } catch (error) {
      console.error('Error updating payment method name:', error);
      toast({
        title: "Error",
        description: "Failed to update payment method name",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return <div className="animate-pulse">Loading payment methods...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Payment Methods</h2>
        <p className="text-gray-600">Manage available payment options for customers</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Available Payment Methods</span>
          </CardTitle>
          <CardDescription>Configure which payment methods customers can use</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {paymentMethods.map((method) => (
            <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-4 flex-1">
                <Switch
                  checked={method.enabled}
                  onCheckedChange={(enabled) => togglePaymentMethod(method.id, enabled)}
                />
                {method.editable ? (
                  <Input
                    value={method.name}
                    onChange={(e) => updatePaymentMethodName(method.id, e.target.value)}
                    className="max-w-xs"
                    placeholder="Payment method name"
                  />
                ) : (
                  <span className="font-medium text-gray-900">{method.name}</span>
                )}
                <span className={`px-2 py-1 text-xs rounded-full ${
                  method.enabled 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {method.enabled ? 'Active' : 'Inactive'}
                </span>
              </div>
              {method.editable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removePaymentMethod(method.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          
          <Button onClick={addPaymentMethod} variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add New Payment Method
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentMethodsSection;
