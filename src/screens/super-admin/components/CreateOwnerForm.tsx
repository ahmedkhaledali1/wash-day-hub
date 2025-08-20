
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { CompanySelector } from './CompanySelector';
import { PasswordField } from './PasswordField';
import { PersonalInfoFields } from './PersonalInfoFields';

type Company = Database['public']['Tables']['companies']['Row'];

const createOwnerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  companyId: z.string().min(1, 'Please select a company'),
});

export type CreateOwnerData = z.infer<typeof createOwnerSchema>;

interface CreateOwnerFormProps {
  companies: Company[];
  loadingCompanies: boolean;
  isSubmitting: boolean;
  onSubmit: (data: CreateOwnerData) => Promise<void>;
}

export const CreateOwnerForm = ({ companies, loadingCompanies, isSubmitting, onSubmit }: CreateOwnerFormProps) => {
  const form = useForm<CreateOwnerData>({
    resolver: zodResolver(createOwnerSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      companyId: '',
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input 
                  type="email" 
                  placeholder="owner@company.com" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <PersonalInfoFields form={form} />

        <CompanySelector 
          form={form} 
          companies={companies} 
          loadingCompanies={loadingCompanies} 
        />

        <PasswordField form={form} />

        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Make sure to share the login credentials with the owner securely. 
            They can change their password after logging in.
          </p>
        </div>

        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating Owner Account...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4 mr-2" />
              Create Owner Account
            </>
          )}
        </Button>
      </form>
    </Form>
  );
};
