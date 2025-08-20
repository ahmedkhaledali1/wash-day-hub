-- Remove the foreign key constraint that requires profiles.id to reference auth.users.id
-- This will allow customer profiles to be created without auth accounts
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Update the create_customer_profile function to work with the new structure
CREATE OR REPLACE FUNCTION public.create_customer_profile(
  p_company_id uuid,
  p_first_name text,
  p_last_name text,
  p_phone_number text,
  p_email text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_customer_id uuid;
BEGIN
  -- Generate new UUID for customer
  new_customer_id := gen_random_uuid();
  
  -- Insert the customer profile
  INSERT INTO public.profiles (
    id,
    company_id,
    first_name,
    last_name,
    phone_number,
    email,
    role,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    new_customer_id,
    p_company_id,
    p_first_name,
    p_last_name,
    p_phone_number,
    p_email,
    'customer',
    true,
    now(),
    now()
  );
  
  -- Return the new customer ID
  RETURN new_customer_id;
END;
$$;