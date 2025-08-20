
-- Update the generate_order_number function to use cumulative numbering
-- This removes the daily reset behavior and ensures numbers keep increasing
CREATE OR REPLACE FUNCTION generate_order_number(company_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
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
$$;

-- Update existing orders with new accumulative numbering format
-- This preserves chronological order: oldest orders get lowest numbers
UPDATE orders 
SET order_number = (
  SELECT company_prefix || '-' || LPAD(row_number::TEXT, 6, '0')
  FROM (
    SELECT 
      o2.id,
      UPPER(SUBSTRING(c.name FROM 1 FOR 3)) as company_prefix,
      ROW_NUMBER() OVER (PARTITION BY o2.company_id ORDER BY o2.created_at) as row_number
    FROM orders o2
    JOIN companies c ON o2.company_id = c.id
  ) numbered_orders
  WHERE numbered_orders.id = orders.id
);

-- Verify the migration results
SELECT 
  c.name as company_name,
  COUNT(*) as order_count,
  MIN(o.order_number) as first_order,
  MAX(o.order_number) as last_order,
  MIN(o.created_at) as oldest_order_date,
  MAX(o.created_at) as newest_order_date
FROM orders o
JOIN companies c ON o.company_id = c.id
GROUP BY c.id, c.name
ORDER BY c.name;
