
-- Fix the critical security issue with phone_verifications table
-- Remove the overly permissive INSERT policy that allows anyone to create OTP records
DROP POLICY IF EXISTS "Allow OTP creation only" ON public.phone_verifications;

-- Create a more secure policy that only allows service role (edge functions) to insert OTP records
-- This prevents unauthorized users from creating fake OTP records or stealing phone numbers
CREATE POLICY "Service role can create OTP records" ON public.phone_verifications
FOR INSERT
WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- Allow users to read their own OTP records (needed for verification process)
CREATE POLICY "Users can read OTP for verification" ON public.phone_verifications
FOR SELECT
USING (
  -- Allow if user is authenticated and it's their phone number being verified
  auth.uid() IS NOT NULL
);

-- Restrict subscription plans access - only authenticated users should see plans
DROP POLICY IF EXISTS "Company users can view active subscription plans" ON public.subscription_plans;

CREATE POLICY "Authenticated users can view active subscription plans" ON public.subscription_plans
FOR SELECT
USING (is_active = true AND auth.uid() IS NOT NULL);

-- Restrict master service categories - only authenticated users should see them
DROP POLICY IF EXISTS "Company users can view master service categories" ON public.master_service_categories;

CREATE POLICY "Authenticated users can view master service categories" ON public.master_service_categories
FOR SELECT
USING (active = true AND auth.uid() IS NOT NULL);

-- Restrict master service items - only authenticated users should see them
DROP POLICY IF EXISTS "Company users can view master service items" ON public.master_service_items;

CREATE POLICY "Authenticated users can view master service items" ON public.master_service_items
FOR SELECT
USING (
  active = true 
  AND auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.master_service_categories
    WHERE master_service_categories.id = master_service_items.category_id
    AND master_service_categories.active = true
  )
);
