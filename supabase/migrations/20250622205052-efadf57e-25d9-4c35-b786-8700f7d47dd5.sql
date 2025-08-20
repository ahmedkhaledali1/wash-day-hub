
-- Enable RLS on company_invites table
ALTER TABLE public.company_invites ENABLE ROW LEVEL SECURITY;

-- Allow company admins to create invitations for their own company
CREATE POLICY "Company admins can create invitations" 
ON public.company_invites 
FOR INSERT 
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'company_admin' 
    AND profiles.company_id = company_invites.company_id
  )
);

-- Allow company admins to view invitations for their own company
CREATE POLICY "Company admins can view their company invitations" 
ON public.company_invites 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'company_admin' 
    AND profiles.company_id = company_invites.company_id
  )
);

-- Allow company admins to update invitations for their own company
CREATE POLICY "Company admins can update their company invitations" 
ON public.company_invites 
FOR UPDATE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'company_admin' 
    AND profiles.company_id = company_invites.company_id
  )
);

-- Allow company admins to delete invitations for their own company
CREATE POLICY "Company admins can delete their company invitations" 
ON public.company_invites 
FOR DELETE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'company_admin' 
    AND profiles.company_id = company_invites.company_id
  )
);
