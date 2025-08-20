
-- Add domain_identifier column to companies table
ALTER TABLE public.companies 
ADD COLUMN domain_identifier TEXT UNIQUE;

-- Add index for performance
CREATE INDEX idx_companies_domain_identifier ON public.companies(domain_identifier);

-- Add comment explaining the column
COMMENT ON COLUMN public.companies.domain_identifier IS 'Unique domain identifier for company-specific access (e.g., subdomain or custom domain)';
