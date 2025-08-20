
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
