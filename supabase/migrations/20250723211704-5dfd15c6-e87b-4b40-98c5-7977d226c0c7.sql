-- Complete status standardization migration
-- Fix all status variations including the new "Pay Later Unpaid" status

-- Update all status variations to standardized format
UPDATE public.orders 
SET status = CASE 
  -- Standardize "pending" variations
  WHEN LOWER(TRIM(status)) = 'pending' THEN 'Pending'
  
  -- Standardize "in progress" variations  
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'in_progress' THEN 'In Progress'
  WHEN LOWER(TRIM(status)) = 'in progress' THEN 'In Progress'
  
  -- Standardize "ready" variations
  WHEN LOWER(TRIM(status)) = 'ready' THEN 'Ready'
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'ready_for_pickup' THEN 'Ready'
  WHEN LOWER(TRIM(status)) = 'ready for pickup' THEN 'Ready'
  
  -- Standardize "completed" variations to "Customer Received"
  WHEN LOWER(TRIM(status)) = 'completed' THEN 'Customer Received'
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'customer_received' THEN 'Customer Received'
  WHEN LOWER(TRIM(status)) = 'customer received' THEN 'Customer Received'
  WHEN LOWER(TRIM(status)) = 'delivered' THEN 'Customer Received'
  
  -- Standardize "cancelled" variations
  WHEN LOWER(TRIM(status)) = 'cancelled' THEN 'Cancelled'
  WHEN LOWER(TRIM(status)) = 'canceled' THEN 'Cancelled'
  
  -- Handle custom payment-related statuses - categorize under "Other"
  WHEN LOWER(TRIM(status)) = 'pay later unpaid' THEN 'Other'
  WHEN LOWER(TRIM(status)) = 'unpaid' THEN 'Other'
  WHEN LOWER(TRIM(status)) = 'partial payment' THEN 'Other'
  
  -- Standardize "other" variations
  WHEN LOWER(TRIM(status)) = 'other' THEN 'Other'
  
  -- Keep existing if already standardized
  ELSE status
END
WHERE status != CASE 
  WHEN LOWER(TRIM(status)) = 'pending' THEN 'Pending'
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'in_progress' THEN 'In Progress'
  WHEN LOWER(TRIM(status)) = 'in progress' THEN 'In Progress'
  WHEN LOWER(TRIM(status)) = 'ready' THEN 'Ready'
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'ready_for_pickup' THEN 'Ready'
  WHEN LOWER(TRIM(status)) = 'ready for pickup' THEN 'Ready'
  WHEN LOWER(TRIM(status)) = 'completed' THEN 'Customer Received'
  WHEN LOWER(TRIM(REPLACE(status, ' ', '_'))) = 'customer_received' THEN 'Customer Received'
  WHEN LOWER(TRIM(status)) = 'customer received' THEN 'Customer Received'
  WHEN LOWER(TRIM(status)) = 'delivered' THEN 'Customer Received'
  WHEN LOWER(TRIM(status)) = 'cancelled' THEN 'Cancelled'
  WHEN LOWER(TRIM(status)) = 'canceled' THEN 'Cancelled'
  WHEN LOWER(TRIM(status)) = 'pay later unpaid' THEN 'Other'
  WHEN LOWER(TRIM(status)) = 'unpaid' THEN 'Other'
  WHEN LOWER(TRIM(status)) = 'partial payment' THEN 'Other'
  WHEN LOWER(TRIM(status)) = 'other' THEN 'Other'
  ELSE status
END;

-- Update the order_status_history table to use standardized statuses as well
UPDATE public.order_status_history 
SET new_status = CASE 
  WHEN LOWER(TRIM(new_status)) = 'pending' THEN 'Pending'
  WHEN LOWER(TRIM(REPLACE(new_status, ' ', '_'))) = 'in_progress' THEN 'In Progress'
  WHEN LOWER(TRIM(new_status)) = 'in progress' THEN 'In Progress'
  WHEN LOWER(TRIM(new_status)) = 'ready' THEN 'Ready'
  WHEN LOWER(TRIM(REPLACE(new_status, ' ', '_'))) = 'ready_for_pickup' THEN 'Ready'
  WHEN LOWER(TRIM(new_status)) = 'ready for pickup' THEN 'Ready'
  WHEN LOWER(TRIM(new_status)) = 'completed' THEN 'Customer Received'
  WHEN LOWER(TRIM(REPLACE(new_status, ' ', '_'))) = 'customer_received' THEN 'Customer Received'
  WHEN LOWER(TRIM(new_status)) = 'customer received' THEN 'Customer Received'
  WHEN LOWER(TRIM(new_status)) = 'delivered' THEN 'Customer Received'
  WHEN LOWER(TRIM(new_status)) = 'cancelled' THEN 'Cancelled'
  WHEN LOWER(TRIM(new_status)) = 'canceled' THEN 'Cancelled'
  WHEN LOWER(TRIM(new_status)) = 'pay later unpaid' THEN 'Other'
  WHEN LOWER(TRIM(new_status)) = 'unpaid' THEN 'Other'
  WHEN LOWER(TRIM(new_status)) = 'partial payment' THEN 'Other'
  WHEN LOWER(TRIM(new_status)) = 'other' THEN 'Other'
  ELSE new_status
END;

UPDATE public.order_status_history 
SET previous_status = CASE 
  WHEN LOWER(TRIM(previous_status)) = 'pending' THEN 'Pending'
  WHEN LOWER(TRIM(REPLACE(previous_status, ' ', '_'))) = 'in_progress' THEN 'In Progress'
  WHEN LOWER(TRIM(previous_status)) = 'in progress' THEN 'In Progress'
  WHEN LOWER(TRIM(previous_status)) = 'ready' THEN 'Ready'
  WHEN LOWER(TRIM(REPLACE(previous_status, ' ', '_'))) = 'ready_for_pickup' THEN 'Ready'
  WHEN LOWER(TRIM(previous_status)) = 'ready for pickup' THEN 'Ready'
  WHEN LOWER(TRIM(previous_status)) = 'completed' THEN 'Customer Received'
  WHEN LOWER(TRIM(REPLACE(previous_status, ' ', '_'))) = 'customer_received' THEN 'Customer Received'
  WHEN LOWER(TRIM(previous_status)) = 'customer received' THEN 'Customer Received'
  WHEN LOWER(TRIM(previous_status)) = 'delivered' THEN 'Customer Received'
  WHEN LOWER(TRIM(previous_status)) = 'cancelled' THEN 'Cancelled'
  WHEN LOWER(TRIM(previous_status)) = 'canceled' THEN 'Cancelled'
  WHEN LOWER(TRIM(previous_status)) = 'pay later unpaid' THEN 'Other'
  WHEN LOWER(TRIM(previous_status)) = 'unpaid' THEN 'Other'
  WHEN LOWER(TRIM(previous_status)) = 'partial payment' THEN 'Other'
  WHEN LOWER(TRIM(previous_status)) = 'other' THEN 'Other'
  ELSE previous_status
END
WHERE previous_status IS NOT NULL;