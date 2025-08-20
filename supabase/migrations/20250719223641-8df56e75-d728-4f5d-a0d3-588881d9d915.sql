
-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  monthly_price numeric(10,2) NOT NULL,
  annual_price numeric(10,2) NOT NULL,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  max_orders integer,
  max_customers integer,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create company subscriptions table
CREATE TABLE public.company_subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.subscription_plans(id),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'suspended', 'cancelled')),
  billing_period text NOT NULL CHECK (billing_period IN ('monthly', 'annual')),
  amount_paid numeric(10,2) NOT NULL,
  start_date timestamp with time zone NOT NULL DEFAULT now(),
  end_date timestamp with time zone NOT NULL,
  auto_renew boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Create subscription payments table
CREATE TABLE public.subscription_payments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subscription_id uuid NOT NULL REFERENCES public.company_subscriptions(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  payment_date timestamp with time zone NOT NULL DEFAULT now(),
  billing_period text NOT NULL CHECK (billing_period IN ('monthly', 'annual')),
  payment_method text NOT NULL DEFAULT 'cash',
  notes text,
  recorded_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create subscription upgrade requests table
CREATE TABLE public.subscription_upgrade_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  current_plan_id uuid NOT NULL REFERENCES public.subscription_plans(id),
  requested_plan_id uuid NOT NULL REFERENCES public.subscription_plans(id),
  requested_billing_period text NOT NULL CHECK (requested_billing_period IN ('monthly', 'annual')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  request_reason text,
  admin_notes text,
  requested_by uuid NOT NULL REFERENCES auth.users(id),
  reviewed_by uuid REFERENCES auth.users(id),
  requested_at timestamp with time zone NOT NULL DEFAULT now(),
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add RLS policies for subscription_plans
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage subscription plans"
  ON public.subscription_plans
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view active subscription plans"
  ON public.subscription_plans
  FOR SELECT
  USING (is_active = true);

-- Add RLS policies for company_subscriptions
ALTER TABLE public.company_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage all company subscriptions"
  ON public.company_subscriptions
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view their own subscription"
  ON public.company_subscriptions
  FOR SELECT
  USING (company_id IN (
    SELECT profiles.company_id
    FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));

-- Add RLS policies for subscription_payments
ALTER TABLE public.subscription_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage all subscription payments"
  ON public.subscription_payments
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view their own payment history"
  ON public.subscription_payments
  FOR SELECT
  USING (company_id IN (
    SELECT profiles.company_id
    FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));

-- Add RLS policies for subscription_upgrade_requests
ALTER TABLE public.subscription_upgrade_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage all upgrade requests"
  ON public.subscription_upgrade_requests
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company admins can manage their upgrade requests"
  ON public.subscription_upgrade_requests
  FOR ALL
  USING (company_id IN (
    SELECT profiles.company_id
    FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = 'company_admin'::user_role
  ));

-- Insert default subscription plans
INSERT INTO public.subscription_plans (name, description, monthly_price, annual_price, features, max_orders, max_customers, display_order) VALUES
('Basic', 'Perfect for small laundry businesses', 19.99, 199.99, '["Up to 100 orders per month", "Basic customer management", "Order tracking", "Email support"]'::jsonb, 100, 50, 1),
('Business Pro', 'Ideal for growing businesses', 39.99, 399.99, '["Unlimited orders", "Advanced analytics", "Custom branding", "Priority support", "API access", "Advanced reporting"]'::jsonb, null, null, 2),
('Enterprise', 'For large-scale operations', 79.99, 799.99, '["Everything in Business Pro", "Multi-location support", "Advanced integrations", "Dedicated account manager", "Custom features", "24/7 phone support"]'::jsonb, null, null, 3);

-- Create function to automatically update subscription status based on end_date
CREATE OR REPLACE FUNCTION update_expired_subscriptions()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.company_subscriptions
  SET status = 'expired', updated_at = now()
  WHERE end_date < now() AND status = 'active';
END;
$$;
