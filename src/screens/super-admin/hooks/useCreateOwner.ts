
import { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { CreateOwnerData } from '../components/CreateOwnerForm';
import { Database } from '@/integrations/supabase/types';

type Company = Database['public']['Tables']['companies']['Row'];

export const useCreateOwner = (companies: Company[]) => {
  const { profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createOwner = async (data: CreateOwnerData, onSuccess: () => void) => {
    if (profile?.role !== 'super_admin') {
      toast({
        title: "Error",
        description: "You must be a super admin to create owner accounts",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('Creating owner account via edge function:', data.email);
      
      // Store current session before making the request
      const { data: currentSession } = await supabase.auth.getSession();
      
      const { data: result, error: functionError } = await supabase.functions.invoke('create-owner', {
        body: {
          email: data.email,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
          companyId: data.companyId,
        }
      });

      if (functionError) {
        console.error('Function error:', functionError);
        throw new Error(functionError.message || 'Failed to create owner account');
      }

      if (result?.error) {
        console.error('Owner creation error:', result.error);
        
        // Check for specific email already exists error
        if (result.error.includes('User already registered') || 
            result.error.includes('email already exists') ||
            result.error.includes('already been registered')) {
          toast({
            title: "Email Already in Use",
            description: `An account with the email "${data.email}" already exists. Please use a different email address or check if the account was already created.`,
            variant: "destructive",
          });
          return;
        }
        
        throw new Error(result.error);
      }

      console.log('Owner account created successfully:', result);

      // Ensure we maintain the current session
      if (currentSession?.session) {
        await supabase.auth.setSession(currentSession.session);
      }

      const selectedCompany = companies.find(c => c.id === data.companyId);

      toast({
        title: "Owner Created Successfully",
        description: `Owner account created for ${data.email} and assigned to ${selectedCompany?.name}. They can now log in with the provided credentials.`,
      });

      onSuccess();

    } catch (error: any) {
      console.error('Error creating owner:', error);
      
      let errorMessage = error.message || 'Failed to create owner account. Please try again.';
      
      // Additional check for email already exists in the error message
      if (errorMessage.includes('User already registered') || 
          errorMessage.includes('email already exists') ||
          errorMessage.includes('already been registered')) {
        errorMessage = `The email "${data.email}" is already in use. Please use a different email address.`;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return { createOwner, isSubmitting };
};
