
-- Migrate existing categories from order_sub_statuses to order_sub_status_categories
INSERT INTO public.order_sub_status_categories (company_id, value, label, is_active)
SELECT DISTINCT 
    company_id,
    category as value,
    CASE 
        WHEN category = 'payment' THEN 'Payment'
        WHEN category = 'customer_issues' THEN 'Customer Issues'
        WHEN category = 'delays' THEN 'Delays'
        WHEN category = 'general' THEN 'General'
        ELSE INITCAP(REPLACE(category, '_', ' '))
    END as label,
    true as is_active
FROM public.order_sub_statuses
WHERE category IS NOT NULL
ON CONFLICT (company_id, value) DO NOTHING;
