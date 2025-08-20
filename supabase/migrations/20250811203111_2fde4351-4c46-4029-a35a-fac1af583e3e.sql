
-- Create function to check if a plan has active subscribers
CREATE OR REPLACE FUNCTION public.has_active_subscribers(plan_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.company_subscriptions 
    WHERE plan_id = plan_id_param 
    AND status = 'active'
  );
END;
$$;

-- Create function to get subscriber count for a plan
CREATE OR REPLACE FUNCTION public.get_plan_subscriber_count(plan_id_param uuid)
RETURNS TABLE(
  active_count bigint,
  total_count bigint,
  expired_count bigint,
  suspended_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE status = 'active') as active_count,
    COUNT(*) as total_count,
    COUNT(*) FILTER (WHERE status = 'expired') as expired_count,
    COUNT(*) FILTER (WHERE status = 'suspended') as suspended_count
  FROM public.company_subscriptions 
  WHERE plan_id = plan_id_param;
END;
$$;

-- Create trigger to prevent deletion of plans with active subscribers
CREATE OR REPLACE FUNCTION public.prevent_plan_deletion_with_active_subscribers()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF has_active_subscribers(OLD.id) THEN
    RAISE EXCEPTION 'Cannot delete subscription plan with active subscribers. Please migrate or pause all subscribers first.';
  END IF;
  RETURN OLD;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS prevent_plan_deletion_trigger ON public.subscription_plans;
CREATE TRIGGER prevent_plan_deletion_trigger
  BEFORE DELETE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION prevent_plan_deletion_with_active_subscribers();

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_company_subscriptions_plan_status ON public.company_subscriptions(plan_id, status);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_active ON public.subscription_plans(is_active, display_order);
