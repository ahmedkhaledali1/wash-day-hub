import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { ArrowLeft } from 'lucide-react';
import { useCreateCompany } from '@/hooks/useCreateCompany';
import CompanyInformationForm from '@/components/dashboard/forms/CompanyInformationForm';
import AdminSetupForm from '@/components/dashboard/forms/AdminSetupForm';
import SubscriptionPlanForm from '@/components/dashboard/forms/SubscriptionPlanForm';
import { CompanyFormData } from '@/types/company';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

interface CreateCompanyScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
}

const CreateCompanyScreen = ({ onBack, onSuccess }: CreateCompanyScreenProps) => {
  const { createCompany, loading } = useCreateCompany();
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  
  const form = useForm<CompanyFormData>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      status: 'active',
      admin_creation_method: 'invite',
      admin_email: '',
      admin_first_name: '',
      admin_last_name: '',
      admin_password: '',
      subscription_plan_id: '',
      billing_period: 'monthly',
    },
  });

  const watchAdminMethod = form.watch('admin_creation_method');

  const fetchSubscriptionPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;

      if (data) {
        const plansWithFeatures = data.map(plan => ({
          ...plan,
          features: Array.isArray(plan.features) ? plan.features as string[] : []
        }));
        setSubscriptionPlans(plansWithFeatures);
      }
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription plans",
        variant: "destructive",
      });
    } finally {
      setPlansLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionPlans();
  }, []);

  const onSubmit = async (data: CompanyFormData) => {
    await createCompany(data, onSuccess);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create New Laundry Company</h1>
          <p className="text-gray-600">Set up a new company, select a subscription plan, and create or invite an admin</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <CompanyInformationForm form={form} />
          
          <SubscriptionPlanForm 
            form={form} 
            plans={subscriptionPlans} 
            isLoading={plansLoading}
          />
          
          <AdminSetupForm form={form} watchAdminMethod={watchAdminMethod} />

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={onBack} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || plansLoading}>
              {loading ? "Creating..." : "Create Company"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CreateCompanyScreen;
