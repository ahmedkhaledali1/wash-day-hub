import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from '@/components/ui/use-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

const signupFormSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupFormSchema>;
type CompanyInvite = Database['public']['Tables']['company_invites']['Row'];

interface InvitationData {
  id: string;
  email: string;
  company_id: string;
  expires_at: string;
  accepted_at: string | null;
  metadata?: {
    first_name?: string;
    last_name?: string;
    role?: string;
  };
}

const EmployeeSignup = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (user) {
      navigate('/');
      return;
    }
    
    if (token) {
      validateInvitation();
    } else {
      setError('No invitation token provided');
      setLoading(false);
    }
  }, [token, user, navigate]);

  const validateInvitation = async () => {
    if (!token) {
      setError('No invitation token provided');
      setLoading(false);
      return;
    }

    try {
      console.log('Validating invitation token:', token);
      console.log('Current time:', new Date().toISOString());
      
      const { data, error } = await supabase
        .from('company_invites')
        .select('*')
        .eq('token', token);

      console.log('Invitation query result:', { data, error });

      if (error) {
        console.error('Error fetching invitation:', error);
        setError(`Database error: ${error.message}`);
        setLoading(false);
        return;
      }

      if (!data || data.length === 0) {
        console.error('No invitation found for token:', token);
        setError('Invalid invitation link - invitation not found');
        setLoading(false);
        return;
      }

      const inviteData = data[0];
      console.log('Found invitation:', inviteData);

      // Check if invitation has already been accepted
      if (inviteData.accepted_at) {
        console.error('Invitation already accepted at:', inviteData.accepted_at);
        setError('This invitation has already been used');
        setLoading(false);
        return;
      }

      // Check if invitation has expired
      const expiresAt = new Date(inviteData.expires_at);
      const now = new Date();
      
      console.log('Invitation expires at:', expiresAt.toISOString());
      console.log('Current time:', now.toISOString());
      console.log('Is expired?', expiresAt < now);
      
      if (expiresAt < now) {
        setError(`This invitation expired on ${expiresAt.toLocaleDateString()}`);
        setLoading(false);
        return;
      }

      console.log('Invitation validated successfully:', inviteData);
      
      // Convert the metadata from Json type to our expected type
      const invitationData: InvitationData = {
        id: inviteData.id,
        email: inviteData.email,
        company_id: inviteData.company_id,
        expires_at: inviteData.expires_at,
        accepted_at: inviteData.accepted_at,
        metadata: inviteData.metadata && typeof inviteData.metadata === 'object' && !Array.isArray(inviteData.metadata) 
          ? inviteData.metadata as { first_name?: string; last_name?: string; role?: string; }
          : undefined
      };
      
      setInvitation(invitationData);
      setLoading(false);

    } catch (error: any) {
      console.error('Error validating invitation:', error);
      setError(`Failed to validate invitation: ${error.message}`);
      setLoading(false);
    }
  };

  const onSubmit = async (data: SignupFormData) => {
    if (!invitation) {
      setError('No valid invitation found');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      console.log('Creating account for email:', invitation.email);

      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: invitation.email,
        password: data.password,
        options: {
          data: {
            first_name: invitation.metadata?.first_name || '',
            last_name: invitation.metadata?.last_name || '',
          }
        }
      });

      if (authError) {
        console.error('Auth error:', authError);
        throw authError;
      }

      if (!authData.user) {
        throw new Error('Failed to create user account');
      }

      console.log('User created successfully:', authData.user.id);

      // Wait a moment for the trigger to potentially create the profile
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if profile exists, if not create it, if yes update it
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Error checking profile:', checkError);
        throw checkError;
      }

      if (!existingProfile) {
        // Create the profile if it doesn't exist
        console.log('Creating new profile for user:', authData.user.id);
        const { error: createError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: invitation.email,
            company_id: invitation.company_id,
            role: 'employee',
            first_name: invitation.metadata?.first_name || '',
            last_name: invitation.metadata?.last_name || '',
          });

        if (createError) {
          console.error('Profile creation error:', createError);
          throw createError;
        }
      } else {
        // Update existing profile
        console.log('Updating existing profile for user:', authData.user.id);
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            company_id: invitation.company_id,
            role: 'employee',
            first_name: invitation.metadata?.first_name || '',
            last_name: invitation.metadata?.last_name || '',
          })
          .eq('id', authData.user.id);

        if (updateError) {
          console.error('Profile update error:', updateError);
          throw updateError;
        }
      }

      // Mark the invitation as accepted
      const { error: inviteError } = await supabase
        .from('company_invites')
        .update({ accepted_at: new Date().toISOString() })
        .eq('id', invitation.id);

      if (inviteError) {
        console.error('Invitation update error:', inviteError);
        // This is not critical, so we don't throw
      }

      toast({
        title: "Account Created Successfully",
        description: "Welcome to the team! You can now access your company dashboard.",
      });

      console.log('Employee signup completed successfully');

      // Navigate to the main dashboard
      navigate('/');

    } catch (error: any) {
      console.error('Error during signup:', error);
      setError(error.message || 'Failed to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Validating invitation...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">Invalid Invitation</CardTitle>
            <CardDescription className="text-center">
              There was an issue with your invitation link
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600 mb-4">
                Please contact your administrator for a new invitation link.
              </p>
              <Button 
                variant="outline" 
                onClick={() => navigate('/auth')}
                className="w-full"
              >
                Go to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <p>Loading invitation details...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-center space-x-2">
            <UserPlus className="h-5 w-5" />
            <span>Complete Your Registration</span>
          </CardTitle>
          <CardDescription className="text-center">
            Welcome! Please set your password to complete your employee account setup.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="text-sm">
              <p><strong>Email:</strong> {invitation.email}</p>
              {invitation.metadata?.first_name && invitation.metadata?.last_name && (
                <p><strong>Name:</strong> {invitation.metadata.first_name} {invitation.metadata.last_name}</p>
              )}
              <p><strong>Role:</strong> Employee</p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Enter your password" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Confirm your password" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Create My Account
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeSignup;
