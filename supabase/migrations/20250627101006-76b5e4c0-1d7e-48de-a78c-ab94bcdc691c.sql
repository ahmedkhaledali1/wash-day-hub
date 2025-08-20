
-- Add new columns to the orders table to capture complete order creation details
ALTER TABLE public.orders 
ADD COLUMN payment_timing text,
ADD COLUMN payment_method text,
ADD COLUMN amount_received numeric DEFAULT 0,
ADD COLUMN adjustment_amount numeric DEFAULT 0,
ADD COLUMN ready_date timestamp with time zone,
ADD COLUMN pictures_urls text[],
ADD COLUMN employee_notes text;

-- Update the items column to store more detailed information
-- (This will preserve existing data while allowing new detailed structure)

-- Add an index for better performance when querying by company and dates
CREATE INDEX IF NOT EXISTS idx_orders_company_created_at ON public.orders(company_id, created_at DESC);

-- Create a function to get detailed order information for company owners
CREATE OR REPLACE FUNCTION public.get_detailed_order_info(order_id uuid)
RETURNS TABLE (
  order_info json,
  employee_info json,
  customer_info json,
  detailed_items json,
  payment_details json,
  timeline json
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;
