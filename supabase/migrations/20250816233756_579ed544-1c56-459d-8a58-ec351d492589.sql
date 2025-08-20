-- Security hardening: Update all database functions to prevent search path manipulation attacks

-- 1. Update seed_default_order_statuses function
CREATE OR REPLACE FUNCTION public.seed_default_order_statuses(company_id_param uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
DECLARE
    status_exists BOOLEAN;
BEGIN
    -- Check and insert Pending status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'pending') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'Pending', 'pending', '#F59E0B', 1, true, true);
    END IF;

    -- Check and insert In Progress status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'in_progress') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'In Progress', 'in_progress', '#3B82F6', 2, true, true);
    END IF;

    -- Check and insert Ready status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'ready') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'Ready', 'ready', '#10B981', 3, true, true);
    END IF;

    -- Check and insert Customer Received status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'customer_received') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'Customer Received', 'customer_received', '#059669', 4, true, true);
    END IF;

    -- Check and insert Cancelled status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'cancelled') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'Cancelled', 'cancelled', '#EF4444', 5, true, true);
    END IF;

    -- Check and insert Other status
    SELECT EXISTS(SELECT 1 FROM public.order_statuses WHERE company_id = company_id_param AND slug = 'other') INTO status_exists;
    IF NOT status_exists THEN
        INSERT INTO public.order_statuses (company_id, name, slug, color, display_order, is_system_default, is_visible)
        VALUES (company_id_param, 'Other', 'other', '#6B7280', 6, true, true);
    END IF;
END;
$function$;

-- 2. Update prevent_system_status_deletion function
CREATE OR REPLACE FUNCTION public.prevent_system_status_deletion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
    IF OLD.is_system_default = true THEN
        RAISE EXCEPTION 'Cannot delete system default status';
    END IF;
    RETURN OLD;
END;
$function$;

-- 3. Update update_expired_subscriptions function
CREATE OR REPLACE FUNCTION public.update_expired_subscriptions()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  UPDATE public.company_subscriptions
  SET status = 'expired', updated_at = now()
  WHERE end_date < now() AND status = 'active';
END;
$function$;

-- 4. Update has_active_subscribers function
CREATE OR REPLACE FUNCTION public.has_active_subscribers(plan_id_param uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.company_subscriptions 
    WHERE plan_id = plan_id_param 
    AND status = 'active'
  );
END;
$function$;

-- 5. Update trigger_seed_default_order_statuses function
CREATE OR REPLACE FUNCTION public.trigger_seed_default_order_statuses()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  -- Call the existing seed function for the new company
  PERFORM public.seed_default_order_statuses(NEW.id);
  RETURN NEW;
END;
$function$;

-- 6. Update get_plan_subscriber_count function
CREATE OR REPLACE FUNCTION public.get_plan_subscriber_count(plan_id_param uuid)
 RETURNS TABLE(active_count bigint, total_count bigint, expired_count bigint, suspended_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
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
$function$;

-- 7. Update create_customer_profile function
CREATE OR REPLACE FUNCTION public.create_customer_profile(p_company_id uuid, p_first_name text, p_last_name text, p_phone_number text, p_email text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
DECLARE
  new_customer_id uuid;
BEGIN
  -- Generate new UUID for customer
  new_customer_id := gen_random_uuid();
  
  -- Insert the customer profile
  INSERT INTO public.profiles (
    id,
    company_id,
    first_name,
    last_name,
    phone_number,
    email,
    role,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    new_customer_id,
    p_company_id,
    p_first_name,
    p_last_name,
    p_phone_number,
    p_email,
    'customer',
    true,
    now(),
    now()
  );
  
  -- Return the new customer ID
  RETURN new_customer_id;
END;
$function$;

-- 8. Update log_subscription_change function
CREATE OR REPLACE FUNCTION public.log_subscription_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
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
$function$;

-- 9. Update prevent_plan_deletion_with_active_subscribers function
CREATE OR REPLACE FUNCTION public.prevent_plan_deletion_with_active_subscribers()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  IF public.has_active_subscribers(OLD.id) THEN
    RAISE EXCEPTION 'Cannot delete subscription plan with active subscribers. Please migrate or pause all subscribers first.';
  END IF;
  RETURN OLD;
END;
$function$;

-- 10. Update get_detailed_order_info function
CREATE OR REPLACE FUNCTION public.get_detailed_order_info(order_id uuid)
 RETURNS TABLE(order_info json, employee_info json, customer_info json, detailed_items json, payment_details json, timeline json)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    to_json(o.*) as order_info,
    to_json(emp.*) as employee_info,
    to_json(cust.*) as customer_info,
    o.items as detailed_items,
    json_build_object(
      'payment_timing', o.payment_timing,
      'payment_method', o.payment_method,
      'amount_received', o.amount_received,
      'adjustment_amount', o.adjustment_amount,
      'total_amount', o.total_amount
    ) as payment_details,
    json_build_object(
      'created_at', o.created_at,
      'updated_at', o.updated_at,
      'ready_date', o.ready_date,
      'pickup_date', o.pickup_date,
      'delivery_date', o.delivery_date
    ) as timeline
  FROM public.orders o
  LEFT JOIN public.profiles emp ON o.employee_id = emp.id
  LEFT JOIN public.profiles cust ON o.customer_id = cust.id
  WHERE o.id = order_id;
END;
$function$;

-- 11. Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$function$;

-- 12. Update get_user_role function
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
 RETURNS user_role
 LANGUAGE sql
 STABLE 
 SECURITY DEFINER
 SET search_path = ''
AS $function$
  SELECT role FROM public.profiles WHERE id = user_id;
$function$;

-- 13. Update get_user_company_id function
CREATE OR REPLACE FUNCTION public.get_user_company_id(user_id uuid)
 RETURNS uuid
 LANGUAGE sql
 STABLE 
 SECURITY DEFINER
 SET search_path = ''
AS $function$
  SELECT company_id FROM public.profiles WHERE id = user_id;
$function$;

-- 14. Update is_super_admin function
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE 
 SECURITY DEFINER
 SET search_path = ''
AS $function$
  SELECT role = 'super_admin' FROM public.profiles WHERE id = user_id;
$function$;

-- 15. Update generate_order_number function
CREATE OR REPLACE FUNCTION public.generate_order_number(company_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
DECLARE
  company_name TEXT;
  order_count INTEGER;
  order_number TEXT;
BEGIN
  -- Get company name (first 3 characters, uppercase)
  SELECT UPPER(SUBSTRING(name FROM 1 FOR 3)) INTO company_name
  FROM public.companies 
  WHERE id = company_id;
  
  -- Get total count of orders for this company (cumulative, never resets)
  SELECT COUNT(*) + 1 INTO order_count
  FROM public.orders 
  WHERE orders.company_id = generate_order_number.company_id;
  
  -- Generate order number: COMPANY-XXXXXX (6-digit padded number)
  order_number := company_name || '-' || LPAD(order_count::TEXT, 6, '0');
  
  RETURN order_number;
END;
$function$;