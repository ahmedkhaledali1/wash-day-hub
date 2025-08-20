
-- Add more detailed columns to subscription_audit_log to preserve subscription plan details
ALTER TABLE subscription_audit_log 
ADD COLUMN IF NOT EXISTS subscription_plan_snapshot jsonb,
ADD COLUMN IF NOT EXISTS financial_impact jsonb;

-- Create financial_audit_log table for tracking financial operations
CREATE TABLE IF NOT EXISTS public.financial_audit_log (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id uuid NOT NULL,
  order_id uuid,
  customer_id uuid,
  action_type text NOT NULL,
  amount numeric,
  payment_method text,
  old_values jsonb,
  new_values jsonb,
  performed_by uuid NOT NULL,
  performed_at timestamp with time zone NOT NULL DEFAULT now(),
  notes text,
  transaction_reference text,
  related_documents text[]
);

-- Add RLS policies for financial_audit_log
ALTER TABLE public.financial_audit_log ENABLE ROW LEVEL SECURITY;

-- Company users can view their financial audit logs
CREATE POLICY "Company users can view their financial audit logs" 
  ON public.financial_audit_log 
  FOR SELECT 
  USING (company_id IN ( 
    SELECT profiles.company_id
    FROM profiles
    WHERE profiles.id = auth.uid() 
    AND profiles.role = ANY (ARRAY['company_admin'::user_role, 'employee'::user_role])
  ));

-- Super admins can manage all financial audit logs
CREATE POLICY "Super admins can manage all financial audit logs" 
  ON public.financial_audit_log 
  FOR ALL 
  USING (is_super_admin(auth.uid()));

-- System can insert financial audit logs
CREATE POLICY "System can insert financial audit logs" 
  ON public.financial_audit_log 
  FOR INSERT 
  WITH CHECK (true);

-- Create function to log financial operations
CREATE OR REPLACE FUNCTION public.log_financial_operation(
  p_company_id uuid,
  p_order_id uuid DEFAULT NULL,
  p_customer_id uuid DEFAULT NULL,
  p_action_type text,
  p_amount numeric DEFAULT NULL,
  p_payment_method text DEFAULT NULL,
  p_old_values jsonb DEFAULT NULL,
  p_new_values jsonb DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_transaction_reference text DEFAULT NULL,
  p_related_documents text[] DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.financial_audit_log (
    company_id,
    order_id,
    customer_id,
    action_type,
    amount,
    payment_method,
    old_values,
    new_values,
    performed_by,
    notes,
    transaction_reference,
    related_documents
  ) VALUES (
    p_company_id,
    p_order_id,
    p_customer_id,
    p_action_type,
    p_amount,
    p_payment_method,
    p_old_values,
    p_new_values,
    COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid),
    p_notes,
    p_transaction_reference,
    p_related_documents
  );
END;
$$;

-- Update the existing log_subscription_change function to include plan snapshot
CREATE OR REPLACE FUNCTION public.log_subscription_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  plan_snapshot jsonb;
  financial_impact jsonb;
BEGIN
  -- Get current plan details for snapshot
  SELECT to_jsonb(sp.*) INTO plan_snapshot
  FROM subscription_plans sp
  WHERE sp.id = NEW.plan_id;

  -- Calculate financial impact
  financial_impact := json_build_object(
    'billing_period', NEW.billing_period,
    'amount_paid', NEW.amount_paid,
    'previous_amount', CASE WHEN TG_OP = 'UPDATE' THEN OLD.amount_paid ELSE NULL END,
    'status_change', CASE WHEN TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN json_build_object('from', OLD.status, 'to', NEW.status) ELSE NULL END
  );

  INSERT INTO public.subscription_audit_log (
    subscription_id,
    company_id,
    action_type,
    old_values,
    new_values,
    subscription_plan_snapshot,
    financial_impact,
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
    plan_snapshot,
    financial_impact,
    auth.uid(),
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'Subscription created with plan: ' || COALESCE(plan_snapshot->>'name', 'Unknown Plan')
      WHEN OLD.status != NEW.status THEN 'Status changed from ' || OLD.status || ' to ' || NEW.status
      WHEN OLD.plan_id != NEW.plan_id THEN 'Plan changed to: ' || COALESCE(plan_snapshot->>'name', 'Unknown Plan')
      ELSE 'Subscription updated'
    END
  );
  RETURN NEW;
END;
$$;

-- Create trigger for financial operations on orders table
CREATE OR REPLACE FUNCTION public.log_order_financial_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Log payment changes
  IF TG_OP = 'UPDATE' AND (OLD.amount_received != NEW.amount_received OR OLD.payment_method != NEW.payment_method) THEN
    PERFORM log_financial_operation(
      NEW.company_id,
      NEW.id,
      NEW.customer_id,
      'payment_updated',
      NEW.amount_received - COALESCE(OLD.amount_received, 0),
      NEW.payment_method,
      json_build_object('amount_received', OLD.amount_received, 'payment_method', OLD.payment_method),
      json_build_object('amount_received', NEW.amount_received, 'payment_method', NEW.payment_method),
      'Payment amount or method updated for order ' || NEW.order_number
    );
  END IF;

  -- Log total amount changes
  IF TG_OP = 'UPDATE' AND OLD.total_amount != NEW.total_amount THEN
    PERFORM log_financial_operation(
      NEW.company_id,
      NEW.id,
      NEW.customer_id,
      'order_amount_adjusted',
      NEW.total_amount - COALESCE(OLD.total_amount, 0),
      NULL,
      json_build_object('total_amount', OLD.total_amount),
      json_build_object('total_amount', NEW.total_amount),
      'Order total amount adjusted for order ' || NEW.order_number
    );
  END IF;

  -- Log adjustment amount changes
  IF TG_OP = 'UPDATE' AND COALESCE(OLD.adjustment_amount, 0) != COALESCE(NEW.adjustment_amount, 0) THEN
    PERFORM log_financial_operation(
      NEW.company_id,
      NEW.id,
      NEW.customer_id,
      'adjustment_applied',
      COALESCE(NEW.adjustment_amount, 0) - COALESCE(OLD.adjustment_amount, 0),
      NULL,
      json_build_object('adjustment_amount', OLD.adjustment_amount),
      json_build_object('adjustment_amount', NEW.adjustment_amount),
      'Adjustment applied to order ' || NEW.order_number
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS log_order_financial_changes_trigger ON orders;
CREATE TRIGGER log_order_financial_changes_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION log_order_financial_changes();
