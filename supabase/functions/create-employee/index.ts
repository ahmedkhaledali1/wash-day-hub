
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateEmployeeRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Create regular client to verify the requesting user
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    );

    // Verify the user is authenticated and get their profile
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('User verification error:', userError);
      throw new Error('Unauthorized');
    }

    // Get the user's profile to check if they're a company admin
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, company_id')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError);
      throw new Error('Unable to verify user permissions');
    }

    // Check if user is a company admin
    if (profile.role !== 'company_admin') {
      throw new Error('Only company admins can create employee accounts');
    }

    // Parse request body
    const { email, password, firstName, lastName, companyId }: CreateEmployeeRequest = await req.json();

    // Verify the company ID matches the admin's company
    if (companyId !== profile.company_id) {
      throw new Error('Cannot create employees for a different company');
    }

    console.log('Creating employee account:', { email, firstName, lastName, companyId });

    // Create the user account using admin client
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Skip email confirmation
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
      }
    });

    if (authError) {
      console.error('Auth creation error:', authError);
      throw authError;
    }

    if (!authData.user) {
      throw new Error('Failed to create user account');
    }

    console.log('User created successfully:', authData.user.id);

    // Create or update the profile using admin client
    const { error: profileError2 } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: authData.user.id,
        email: email,
        company_id: companyId,
        role: 'employee',
        first_name: firstName,
        last_name: lastName,
        is_active: true,
      });

    if (profileError2) {
      console.error('Profile creation error:', profileError2);
      // Try to clean up the user account if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      throw profileError2;
    }

    console.log('Employee account created successfully');

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
        }
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error('Error in create-employee function:', error);
    
    let errorMessage = 'Failed to create employee account. Please try again.';
    
    if (error.message?.includes('User already registered')) {
      errorMessage = 'An account with this email already exists.';
    } else if (error.message?.includes('Invalid email')) {
      errorMessage = 'Please enter a valid email address.';
    } else if (error.message?.includes('Unauthorized')) {
      errorMessage = 'You are not authorized to perform this action.';
    } else if (error.message?.includes('Only company admins')) {
      errorMessage = 'Only company administrators can create employee accounts.';
    }
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: error.message?.includes('Unauthorized') ? 401 : 400,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }
};

serve(handler);
