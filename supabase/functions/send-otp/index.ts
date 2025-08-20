
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SendOTPRequest {
  phoneNumber: string;
  companyId?: string;
  isCustomerLogin?: boolean;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phoneNumber, companyId, isCustomerLogin }: SendOTPRequest = await req.json();

    if (!phoneNumber) {
      return new Response(
        JSON.stringify({ 
          error: 'Phone number is required'
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // For customer login, we need to find which company they belong to
    let targetCompanyId = companyId;
    
    if (isCustomerLogin && !companyId) {
      const { data: customerProfile, error: profileError } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('phone_number', phoneNumber)
        .eq('role', 'customer')
        .maybeSingle();

      if (profileError || !customerProfile) {
        return new Response(
          JSON.stringify({ 
            error: 'Customer not found. Please contact support.'
          }),
          {
            status: 404,
            headers: {
              'Content-Type': 'application/json',
              ...corsHeaders,
            },
          }
        );
      }

      targetCompanyId = customerProfile.company_id;
    }

    if (!targetCompanyId) {
      return new Response(
        JSON.stringify({ 
          error: 'Company information is required'
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiration time (5 minutes from now for better security)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    // Delete any existing unverified OTP for this phone number and company
    const { error: deleteError } = await supabase
      .from('phone_verifications')
      .delete()
      .eq('phone_number', phoneNumber)
      .eq('company_id', targetCompanyId)
      .eq('verified', false);

    if (deleteError) {
      console.error('Cleanup error:', deleteError);
    }

    // Store OTP in database
    const { data: otpData, error: otpError } = await supabase
      .from('phone_verifications')
      .insert({
        phone_number: phoneNumber,
        otp_code: otpCode,
        company_id: targetCompanyId,
        expires_at: expiresAt
      })
      .select()
      .single();

    if (otpError) {
      console.error('Storage error:', otpError);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send OTP'
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    // In production, send OTP via SMS service instead of returning it

    return new Response(
      JSON.stringify({
        success: true,
        message: 'OTP sent successfully',
        // Remove this in production - only for demo
        otp: otpCode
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
    // Log error details internally but don't expose them
    console.error('Send OTP error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Failed to send OTP'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }
};

serve(handler);
