
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { handleCorsRequest } from './cors.ts';
import { validateRequest } from './validation.ts';
import { verifyOTPCode } from './otp-verification.ts';
import { findOrCreateCustomer } from './customer-management.ts';
import { createErrorResponse, createSuccessResponse } from './response-utils.ts';
import { VerifyOTPRequest } from './types.ts';

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return handleCorsRequest();
  }

  try {
    const requestData: VerifyOTPRequest = await req.json();
    const { phoneNumber, otpCode, companyId, customerData, orderId, isCustomerLogin } = requestData;

    // For customer login, we need to find the company first
    let targetCompanyId = companyId;
    
    if (isCustomerLogin && !companyId) {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.50.0");
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      const { data: customerProfile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('company_id')
        .eq('phone_number', phoneNumber)
        .eq('role', 'customer')
        .maybeSingle();

      if (profileError || !customerProfile) {
        return createErrorResponse('Customer not found. Please contact support.', 404);
      }

      targetCompanyId = customerProfile.company_id;
    }

    // Validate request (now with potentially updated companyId)
    const validationError = validateRequest({
      ...requestData,
      companyId: targetCompanyId
    });
    if (validationError) {
      return createErrorResponse(validationError);
    }

    // Verify OTP
    await verifyOTPCode(phoneNumber, otpCode, targetCompanyId);

    // Find or create customer and establish session
    const { customer, isNewCustomer, session } = await findOrCreateCustomer(
      phoneNumber, 
      targetCompanyId, 
      customerData
    );

    if (orderId && customer) {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.50.0");
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      const { error: orderBindError } = await supabaseAdmin
        .from('orders')
        .update({ customer_id: customer.id })
        .eq('id', orderId)
        .eq('company_id', targetCompanyId);

      if (orderBindError) {
        // Log internally but don't expose details
        console.error('Order binding failed:', orderBindError);
      }
    }

    return createSuccessResponse({
      success: true,
      customer: customer,
      isNewCustomer: isNewCustomer,
      session: session
    });

  } catch (error: any) {
    // Log error details internally for debugging but don't expose them
    console.error('Verify OTP error:', error);
    
    return createErrorResponse('Internal server error', 500);
  }
};

serve(handler);
