-- Fix security warning by setting search_path for the trigger function
CREATE OR REPLACE FUNCTION public.trigger_seed_default_order_statuses()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the existing seed function for the new company
  PERFORM public.seed_default_order_statuses(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';