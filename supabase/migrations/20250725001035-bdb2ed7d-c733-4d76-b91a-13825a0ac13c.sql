-- Add sub_status column to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS sub_status TEXT;

-- Fix existing orders with custom statuses in main status field
-- Move non-system statuses to sub_status and set main status to 'Other'
UPDATE public.orders 
SET 
  sub_status = status,
  status = 'Other'
WHERE status NOT IN ('Pending', 'In Progress', 'Ready', 'Customer Received', 'Cancelled', 'Other');

-- Add constraint to ensure only system statuses are allowed in main status field
ALTER TABLE public.orders 
ADD CONSTRAINT valid_main_status 
CHECK (status IN ('Pending', 'In Progress', 'Ready', 'Customer Received', 'Cancelled', 'Other'));