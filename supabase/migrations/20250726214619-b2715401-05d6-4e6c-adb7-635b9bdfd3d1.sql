-- Create trigger to automatically seed default order statuses for new companies
CREATE OR REPLACE FUNCTION public.trigger_seed_default_order_statuses()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the existing seed function for the new company
  PERFORM public.seed_default_order_statuses(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
DROP TRIGGER IF EXISTS seed_statuses_on_company_insert ON public.companies;
CREATE TRIGGER seed_statuses_on_company_insert
  AFTER INSERT ON public.companies
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_seed_default_order_statuses();

-- Seed default statuses for existing companies that don't have any
DO $$
DECLARE
  company_record RECORD;
  status_count INTEGER;
BEGIN
  FOR company_record IN SELECT id FROM public.companies LOOP
    -- Check if company already has statuses
    SELECT COUNT(*) INTO status_count 
    FROM public.order_statuses 
    WHERE company_id = company_record.id;
    
    -- If no statuses exist, seed them
    IF status_count = 0 THEN
      PERFORM public.seed_default_order_statuses(company_record.id);
    END IF;
  END LOOP;
END $$;