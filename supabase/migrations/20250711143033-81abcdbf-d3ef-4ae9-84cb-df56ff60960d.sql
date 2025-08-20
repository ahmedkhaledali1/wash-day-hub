
-- First, update existing status names for all companies
UPDATE public.order_statuses 
SET name = 'Customer Received', slug = 'customer_received'
WHERE slug = 'completed' AND is_system_default = true;

UPDATE public.order_statuses 
SET name = 'Ready', slug = 'ready'
WHERE slug = 'ready_for_pickup' AND is_system_default = true;

-- Create a function to seed default statuses for companies
CREATE OR REPLACE FUNCTION public.seed_default_order_statuses(company_id_param UUID)
RETURNS VOID AS $$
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
$$ LANGUAGE plpgsql;

-- Seed default statuses for all existing companies
DO $$
DECLARE
    company_record RECORD;
BEGIN
    FOR company_record IN SELECT id FROM public.companies LOOP
        PERFORM public.seed_default_order_statuses(company_record.id);
    END LOOP;
END $$;

-- Add a constraint to prevent deletion of system default statuses
CREATE OR REPLACE FUNCTION public.prevent_system_status_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.is_system_default = true THEN
        RAISE EXCEPTION 'Cannot delete system default status';
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to prevent deletion of system default statuses
DROP TRIGGER IF EXISTS prevent_system_status_deletion_trigger ON public.order_statuses;
CREATE TRIGGER prevent_system_status_deletion_trigger
    BEFORE DELETE ON public.order_statuses
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_system_status_deletion();
