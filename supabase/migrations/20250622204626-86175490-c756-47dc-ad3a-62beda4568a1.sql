
-- Add metadata column to company_invites table to store employee details
ALTER TABLE public.company_invites 
ADD COLUMN metadata JSONB;
