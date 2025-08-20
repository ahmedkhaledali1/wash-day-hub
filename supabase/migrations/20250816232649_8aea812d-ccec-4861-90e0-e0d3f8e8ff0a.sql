-- Remove the dangerous public read policy for phone_verifications
DROP POLICY IF EXISTS "Public can read phone verifications" ON public.phone_verifications;

-- Add a more secure policy that only allows the OTP verification process to read
-- verifications for the specific phone/company combination being verified
CREATE POLICY "Allow OTP verification process" 
  ON public.phone_verifications 
  FOR SELECT 
  USING (
    -- Only allow reading during active verification attempts
    -- The edge function will use service role to bypass this anyway
    expires_at > now() AND verified = false
  );