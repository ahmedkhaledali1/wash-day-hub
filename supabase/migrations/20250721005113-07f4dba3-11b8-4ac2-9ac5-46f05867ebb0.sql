
-- Add payment proof attachments and enhanced payment tracking
ALTER TABLE public.subscription_payments 
ADD COLUMN payment_period_start DATE,
ADD COLUMN payment_period_end DATE,
ADD COLUMN payment_proof_url TEXT,
ADD COLUMN payment_proof_filename TEXT;

-- Add plan change history table
CREATE TABLE public.subscription_plan_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  changed_by UUID NOT NULL REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  change_type TEXT NOT NULL CHECK (change_type IN ('price_update', 'feature_update', 'status_change', 'description_update')),
  old_values JSONB,
  new_values JSONB,
  change_notes TEXT
);

-- Add subscription audit log table
CREATE TABLE public.subscription_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subscription_id UUID NOT NULL REFERENCES public.company_subscriptions(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('status_change', 'payment_recorded', 'upgrade_approved', 'upgrade_rejected', 'plan_changed', 'subscription_created')),
  old_values JSONB,
  new_values JSONB,
  performed_by UUID NOT NULL REFERENCES auth.users(id),
  performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT
);

-- Add RLS policies for new tables
ALTER TABLE public.subscription_plan_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_audit_log ENABLE ROW LEVEL SECURITY;

-- Policies for subscription_plan_changes
CREATE POLICY "Super admins can manage plan changes"
  ON public.subscription_plan_changes
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view plan changes"
  ON public.subscription_plan_changes
  FOR SELECT
  USING (true);

-- Policies for subscription_audit_log
CREATE POLICY "Super admins can manage audit logs"
  ON public.subscription_audit_log
  FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view their audit logs"
  ON public.subscription_audit_log
  FOR SELECT
  USING (company_id IN (
    SELECT profiles.company_id
    FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));

-- Add function to automatically log subscription changes
CREATE OR REPLACE FUNCTION log_subscription_change()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.subscription_audit_log (
    subscription_id,
    company_id,
    action_type,
    old_values,
    new_values,
    performed_by,
    notes
  ) VALUES (
    NEW.id,
    NEW.company_id,
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'subscription_created'
      WHEN OLD.status != NEW.status THEN 'status_change'
      WHEN OLD.plan_id != NEW.plan_id THEN 'plan_changed'
      ELSE 'subscription_updated'
    END,
    CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END,
    to_jsonb(NEW),
    auth.uid(),
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'Subscription created'
      WHEN OLD.status != NEW.status THEN 'Status changed from ' || OLD.status || ' to ' || NEW.status
      WHEN OLD.plan_id != NEW.plan_id THEN 'Plan changed'
      ELSE 'Subscription updated'
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for subscription changes
CREATE TRIGGER subscription_audit_trigger
  AFTER INSERT OR UPDATE ON public.company_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION log_subscription_change();

-- Enable realtime for relevant tables
ALTER TABLE public.subscription_plans REPLICA IDENTITY FULL;
ALTER TABLE public.company_subscriptions REPLICA IDENTITY FULL;
ALTER TABLE public.subscription_upgrade_requests REPLICA IDENTITY FULL;

-- Add to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.subscription_plans;
ALTER PUBLICATION supabase_realtime ADD TABLE public.company_subscriptions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.subscription_upgrade_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.subscription_audit_log;
