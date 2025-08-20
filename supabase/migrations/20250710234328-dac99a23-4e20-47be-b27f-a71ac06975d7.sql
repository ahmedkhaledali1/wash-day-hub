
-- Create table for company payment methods
CREATE TABLE public.company_payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  editable BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.company_payment_methods ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Company users can manage their payment methods" 
  ON public.company_payment_methods 
  FOR ALL 
  USING (company_id IN (
    SELECT profiles.company_id 
    FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = ANY(ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));

-- Insert default payment methods for existing companies
INSERT INTO public.company_payment_methods (company_id, name, enabled, editable, display_order)
SELECT 
  c.id,
  pm.name,
  pm.enabled,
  pm.editable,
  pm.display_order
FROM public.companies c
CROSS JOIN (
  VALUES 
    ('Cash', true, false, 1),
    ('Credit Card', true, true, 2),
    ('Bank Transfer', false, true, 3),
    ('Digital Wallet', false, true, 4)
) AS pm(name, enabled, editable, display_order);
