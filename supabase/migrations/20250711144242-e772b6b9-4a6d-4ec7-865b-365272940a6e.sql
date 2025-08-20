
-- Create table for custom order sub-status categories
CREATE TABLE public.order_sub_status_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(company_id, value)
);

-- Enable RLS
ALTER TABLE public.order_sub_status_categories ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Company users can manage their sub-status categories" 
  ON public.order_sub_status_categories 
  FOR ALL 
  USING (company_id IN (
    SELECT profiles.company_id 
    FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = ANY(ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));
