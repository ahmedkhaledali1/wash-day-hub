
-- Update all existing services to be active so they appear in the employee interface
UPDATE company_services 
SET active = true, updated_at = now()
WHERE company_id = '2b9a465d-acdd-47ec-97d1-e86e473f1a2d' 
AND active = false;
