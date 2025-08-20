
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

export const verifyOTPCode = async (
  phoneNumber: string,
  otpCode: string,
  companyId: string
) => {
  if (!companyId) {
    throw new Error('Company ID is required for OTP verification');
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  console.log('Verifying OTP for phone:', phoneNumber, 'OTP:', otpCode, 'Company:', companyId);

  // Check if there's a valid OTP record (regardless of verified status)
  const { data: verification, error: verifyError } = await supabaseAdmin
    .from('phone_verifications')
    .select('*')
    .eq('phone_number', phoneNumber)
    .eq('otp_code', otpCode)
    .eq('company_id', companyId)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  console.log('OTP verification query result:', { verification, verifyError });

  if (verifyError) {
    console.error('OTP verification query error:', verifyError);
    throw new Error('Failed to verify OTP');
  }

  if (!verification) {
    console.error('Invalid or expired OTP - no matching record found');
    
    // Debug logging
    const { data: allOtps } = await supabaseAdmin
      .from('phone_verifications')
      .select('*')
      .eq('phone_number', phoneNumber)
      .eq('company_id', companyId);
    
    console.log('All OTP records for this phone/company:', allOtps);
    throw new Error('Invalid or expired OTP');
  }

  // Mark OTP as verified if not already verified
  if (!verification.verified) {
    console.log('OTP verified successfully, marking as verified');
    const { error: updateError } = await supabaseAdmin
      .from('phone_verifications')
      .update({ verified: true })
      .eq('id', verification.id);

    if (updateError) {
      console.error('Failed to mark OTP as verified:', updateError);
    }
  } else {
    console.log('OTP was already verified, proceeding...');
  }

  return verification;
};
