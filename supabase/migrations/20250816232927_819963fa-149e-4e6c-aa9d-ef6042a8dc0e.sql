-- Remove all public access policies for phone_verifications
DROP POLICY IF EXISTS "Allow OTP verification process" ON public.phone_verifications;
DROP POLICY IF EXISTS "Public can create phone verifications" ON public.phone_verifications;
DROP POLICY IF EXISTS "Allow OTP creation only" ON public.phone_verifications;

-- Create a restrictive insert-only policy for OTP creation
CREATE POLICY "Allow OTP creation only" 
  ON public.phone_verifications 
  FOR INSERT 
  WITH CHECK (true);

-- Ensure company users can only manage their own company's verifications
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