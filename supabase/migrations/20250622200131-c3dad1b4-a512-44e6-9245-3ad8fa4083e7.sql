
-- Create table for company invitations
CREATE TABLE public.company_invites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on company_invites
ALTER TABLE public.company_invites ENABLE ROW LEVEL SECURITY;

-- RLS policy for company invites - only super admins and company users can manage
CREATE POLICY "Super admins can manage all invites"
  ON public.company_invites
  FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

-- Allow company admins to manage invites for their company
CREATE POLICY "Company users can manage their company invites"
  ON public.company_invites
  FOR ALL
  TO authenticated
  USING (company_id = public.get_user_company_id(auth.uid()));

-- Allow public read access for invitation validation (signup process)
CREATE POLICY "Anyone can read invites for signup validation"
  ON public.company_invites
  FOR SELECT
  TO anon
  USING (true);

-- Create index for performance
CREATE INDEX idx_company_invites_token ON public.company_invites(token);
CREATE INDEX idx_company_invites_email ON public.company_invites(email);
CREATE INDEX idx_company_invites_company_id ON public.company_invites(company_id);
