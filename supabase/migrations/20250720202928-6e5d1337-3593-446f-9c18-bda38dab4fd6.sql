
-- Create default Basic subscriptions for all existing companies that don't have subscriptions
INSERT INTO public.company_subscriptions (
  company_id,
  plan_id,
  status,
  billing_period,
  amount_paid,
  start_date,
  end_date,
  auto_renew,
  created_by
)
SELECT 
  c.id as company_id,
  sp.id as plan_id,
  'active' as status,
  'annual' as billing_period,
  sp.annual_price as amount_paid,
  c.created_at as start_date,
  c.created_at + INTERVAL '1 year' as end_date,
  false as auto_renew,
  (SELECT id FROM auth.users WHERE email LIKE '%@%' ORDER BY created_at LIMIT 1) as created_by
FROM public.companies c
CROSS JOIN public.subscription_plans sp
WHERE sp.name = 'Basic' 
  AND sp.is_active = true
  AND NOT EXISTS (
    SELECT 1 FROM public.company_subscriptions cs 
    WHERE cs.company_id = c.id
  );

-- Create initial payment records for the new subscriptions
INSERT INTO public.subscription_payments (
  subscription_id,
  company_id,
  amount,
  payment_date,
  billing_period,
  payment_method,
  notes,
  recorded_by
)
SELECT 
  cs.id as subscription_id,
  cs.company_id,
  cs.amount_paid as amount,
  cs.start_date as payment_date,
  cs.billing_period,
  'cash' as payment_method,
  'Initial subscription setup' as notes,
  cs.created_by as recorded_by
FROM public.company_subscriptions cs
WHERE cs.id IN (
  SELECT id FROM public.company_subscriptions 
  WHERE created_at >= NOW() - INTERVAL '1 minute'
);
