
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateOwnerRequest {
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

    // Get the user's profile to check if they're a super admin
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError);
      throw new Error('Unable to verify user permissions');
    }

    // Check if user is a super admin
    if (profile.role !== 'super_admin') {
      throw new Error('Only super admins can create owner accounts');
    }

    // Parse request body
    const { email, password, firstName, lastName, companyId }: CreateOwnerRequest = await req.json();

    // Verify the company exists
    const { data: company, error: companyError } = await supabaseAdmin
      .from('companies')
      .select('id, name')
      .eq('id', companyId)
      .single();

    if (companyError || !company) {
      console.error('Company verification error:', companyError);
      throw new Error('Invalid company ID');
    }

    console.log('Creating owner account:', { email, firstName, lastName, companyId, companyName: company.name });

    // Create the user account using admin client (without affecting current session)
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
        role: 'company_admin',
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

    console.log('Owner account created and assigned successfully');

    // Return success without affecting the current session
    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
        },
        company: {
          id: company.id,
          name: company.name,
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
    console.error('Error in create-owner function:', error);
    
    let errorMessage = 'Failed to create owner account. Please try again.';
    
    if (error.message?.includes('User already registered')) {
      errorMessage = 'An account with this email already exists.';
    } else if (error.message?.includes('Invalid email')) {
      errorMessage = 'Please enter a valid email address.';
    } else if (error.message?.includes('Unauthorized')) {
      errorMessage = 'You are not authorized to perform this action.';
    } else if (error.message?.includes('Only super admins')) {
      errorMessage = 'Only super administrators can create owner accounts.';
    } else if (error.message?.includes('Invalid company ID')) {
      errorMessage = 'The selected company does not exist.';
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
