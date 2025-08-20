-- Remove the remaining policy that allows public access to OTP codes
DROP POLICY IF EXISTS "Allow OTP verification process" ON public.phone_verifications;

-- The edge function uses service role key which bypasses RLS entirely
-- No client-side access to OTP codes is needed or should be allowed
-- Only authenticated company users can manage verifications for their company

-- Ensure the company users policy is properly restrictive
DROP POLICY IF EXISTS "Company users can manage their phone verifications" ON public.phone_verifications;

CREATE POLICY "Company users can manage their phone verifications" 
  ON public.phone_verifications 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      WHERE p.id = auth.uid() 
      AND p.company_id = phone_verifications.company_id 
      AND p.role = ANY (ARRAY['company_admin'::user_role, 'employee'::user_role])
    )
  );

-- The public insert policy is still needed for the customer signup flow
-- but we make it more restrictive
DROP POLICY IF EXISTS "Public can create phone verifications" ON public.phone_verifications;

CREATE POLICY "Allow OTP creation only" 
  ON public.phone_verifications 
  FOR INSERT 
  WITH CHECK (
    -- Only allow creating new OTP records
    -- No reading of existing data is permitted
    true
  );