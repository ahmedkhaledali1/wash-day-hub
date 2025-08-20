
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { CompanyFormData } from '@/types/company';
import { Database } from '@/integrations/supabase/types';

type CompanyStatus = Database['public']['Enums']['company_status'];

export const useCreateCompany = () => {
  const [loading, setLoading] = useState(false);

  const createCompany = async (data: CompanyFormData, onSuccess: () => void) => {
    setLoading(true);
    try {
      // Store current session before any operations
      const { data: currentSession } = await supabase.auth.getSession();

      // Create the company first
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city,
          state: data.state,
          zip_code: data.zip_code,
          status: data.status as CompanyStatus,
        })
        .select()
        .single();

      if (companyError) throw companyError;

      // Get the selected subscription plan
      const { data: selectedPlan, error: planError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', data.subscription_plan_id)
        .single();

      if (planError) throw planError;

      // Calculate subscription end date
      const startDate = new Date();
      const endDate = new Date(startDate);
      
      if (data.billing_period === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      // Calculate amount based on billing period
      const amount = data.billing_period === 'monthly' 
        ? selectedPlan.monthly_price 
        : selectedPlan.annual_price;

      // Get current user for created_by field
      const { data: currentUser } = await supabase.auth.getUser();

      // Create the company subscription
      const { error: subscriptionError } = await supabase
        .from('company_subscriptions')
        .insert({
          company_id: company.id,
          plan_id: data.subscription_plan_id,
          status: 'active',
          billing_period: data.billing_period,
          amount_paid: amount,
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          auto_renew: false,
          created_by: currentUser.user?.id,
        });

      if (subscriptionError) throw subscriptionError;

      // Handle admin creation based on method
      if (data.admin_creation_method === 'immediate') {
        // Use the same create-owner edge function to avoid session issues
        const { data: result, error: functionError } = await supabase.functions.invoke('create-owner', {
          body: {
            email: data.admin_email,
            password: data.admin_password!,
            firstName: data.admin_first_name || '',
            lastName: data.admin_last_name || '',
            companyId: company.id,
          }
        });

        if (functionError) {
          console.error('Function error:', functionError);
          throw new Error(functionError.message || 'Failed to create admin account');
        }

        if (result?.error) {
          console.error('Admin creation error:', result.error);
          throw new Error(result.error);
        }

        // Restore the current session to prevent logging out the super admin
        if (currentSession?.session) {
          await supabase.auth.setSession(currentSession.session);
        }

        toast({
          title: "Success!",
          description: `Company "${company.name}" created with ${selectedPlan.name} plan (${data.billing_period}). Admin account created for ${data.admin_email}. The admin can now log in with the provided credentials.`,
        });
      } else if (data.admin_creation_method === 'invite') {
        // Send invitation
        const token = crypto.randomUUID();
        
        const { error: inviteError } = await supabase
          .from('company_invites')
          .insert({
            company_id: company.id,
            email: data.admin_email,
            token: token,
            invited_by: currentUser.user!.id,
          });

        if (inviteError) throw inviteError;

        toast({
          title: "Success!",
          description: `Company "${company.name}" created with ${selectedPlan.name} plan (${data.billing_period}). Invitation sent to ${data.admin_email}`,
        });
      } else if (data.admin_creation_method === 'skip') {
        // Skip admin creation
        toast({
          title: "Success!",
          description: `Company "${company.name}" created with ${selectedPlan.name} plan (${data.billing_period}). No admin account was created - you can add one later.`,
        });
      }

      onSuccess();
    } catch (error: any) {
      console.error('Error creating company:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create company",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return { createCompany, loading };
};
