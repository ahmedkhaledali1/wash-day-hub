
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Company users can view plan changes" ON public.subscription_plan_changes;

-- Create a more restrictive policy that only allows company users to view changes related to their own company's subscriptions
CREATE POLICY "Company users can view own company plan changes" ON public.subscription_plan_changes
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.company_subscriptions cs
    JOIN public.profiles p ON p.company_id = cs.company_id
    WHERE cs.plan_id = subscription_plan_changes.plan_id
    AND p.id = auth.uid()
    AND p.role IN ('company_admin', 'employee')
  )
);
