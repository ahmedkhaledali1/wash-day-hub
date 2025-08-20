
-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL UNIQUE,
  qr_code_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  items JSONB,
  total_amount DECIMAL(10,2),
  notes TEXT,
  pickup_date TIMESTAMP WITH TIME ZONE,
  delivery_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create phone verification table for OTP
CREATE TABLE public.phone_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone_number TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  verified BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add phone number to profiles table if not exists
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- Create indexes for better performance
CREATE INDEX idx_orders_company_id ON public.orders(company_id);
CREATE INDEX idx_orders_employee_id ON public.orders(employee_id);
CREATE INDEX idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX idx_orders_qr_code_token ON public.orders(qr_code_token);
CREATE INDEX idx_phone_verifications_phone_number ON public.phone_verifications(phone_number);
CREATE INDEX idx_phone_verifications_company_id ON public.phone_verifications(company_id);

-- Add RLS policies for orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policy: Company admins and employees can manage orders for their company
CREATE POLICY "Company users can manage their company orders" 
ON public.orders 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND p.company_id = orders.company_id 
    AND p.role IN ('company_admin', 'employee')
  )
);

-- Policy: Customers can view their own orders
CREATE POLICY "Customers can view their own orders" 
ON public.orders 
FOR SELECT 
USING (customer_id = auth.uid());

-- Add RLS policies for phone verifications
ALTER TABLE public.phone_verifications ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public access for phone verification (needed for customer onboarding)
CREATE POLICY "Public can create phone verifications" 
ON public.phone_verifications 
FOR INSERT 
WITH CHECK (true);

-- Policy: Allow public read for verification process
CREATE POLICY "Public can read phone verifications" 
ON public.phone_verifications 
FOR SELECT 
USING (true);

-- Policy: Company users can manage verifications for their company
CREATE POLICY "Company users can manage their phone verifications" 
ON public.phone_verifications 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND p.company_id = phone_verifications.company_id 
    AND p.role IN ('company_admin', 'employee')
  )
);

-- Function to generate unique order number
CREATE OR REPLACE FUNCTION generate_order_number(company_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  company_name TEXT;
  order_count INTEGER;
  order_number TEXT;
BEGIN
  -- Get company name (first 3 characters, uppercase)
  SELECT UPPER(SUBSTRING(name FROM 1 FOR 3)) INTO company_name
  FROM public.companies 
  WHERE id = company_id;
  
  -- Get count of orders for this company today
  SELECT COUNT(*) + 1 INTO order_count
  FROM public.orders 
  WHERE orders.company_id = generate_order_number.company_id 
  AND DATE(created_at) = CURRENT_DATE;
  
  -- Generate order number: COMPANY-YYYYMMDD-XXX
  order_number := company_name || '-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(order_count::TEXT, 3, '0');
  
  RETURN order_number;
END;
$$;
