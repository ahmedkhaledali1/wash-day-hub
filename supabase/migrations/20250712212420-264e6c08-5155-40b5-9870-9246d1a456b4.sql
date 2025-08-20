
-- Add cancellation_reason and cancellation_attachments fields to orders table
ALTER TABLE public.orders 
ADD COLUMN cancellation_reason TEXT,
ADD COLUMN cancellation_attachments TEXT[];

-- Update the orders table to better track cancellation data
COMMENT ON COLUMN public.orders.cancellation_reason IS 'Reason provided when order is cancelled';
COMMENT ON COLUMN public.orders.cancellation_attachments IS 'URLs of documents/images attached during cancellation';
