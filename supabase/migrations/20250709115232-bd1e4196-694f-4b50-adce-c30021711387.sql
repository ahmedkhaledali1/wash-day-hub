
-- Create master service categories table managed by super admin
CREATE TABLE public.master_service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID REFERENCES public.profiles(id)
);

-- Create master service items table managed by super admin  
CREATE TABLE public.master_service_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.master_service_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  icon TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID REFERENCES public.profiles(id)
);

-- Create company seed history tracking table
CREATE TABLE public.company_seed_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  last_seeded_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  services_added INTEGER DEFAULT 0,
  items_added INTEGER DEFAULT 0,
  master_data_version TIMESTAMP WITH TIME ZONE,
  UNIQUE(company_id)
);

-- Enable RLS on master tables
ALTER TABLE public.master_service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_service_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_seed_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for master_service_categories
CREATE POLICY "Super admins can manage master service categories" 
  ON public.master_service_categories 
  FOR ALL 
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view master service categories" 
  ON public.master_service_categories 
  FOR SELECT 
  USING (active = true);

-- RLS Policies for master_service_items
CREATE POLICY "Super admins can manage master service items" 
  ON public.master_service_items 
  FOR ALL 
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Company users can view master service items" 
  ON public.master_service_items 
  FOR SELECT 
  USING (active = true AND EXISTS (
    SELECT 1 FROM public.master_service_categories 
    WHERE id = category_id AND active = true
  ));

-- RLS Policies for company_seed_history
CREATE POLICY "Company users can manage their seed history" 
  ON public.company_seed_history 
  FOR ALL 
  USING (company_id IN (
    SELECT company_id FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('company_admin', 'employee')
  ));

CREATE POLICY "Super admins can view all seed history" 
  ON public.company_seed_history 
  FOR SELECT 
  USING (is_super_admin(auth.uid()));

-- Insert current hardcoded data into master tables
INSERT INTO public.master_service_categories (name, slug, display_order, active) VALUES
('Dry Cleaning', 'dry_cleaning', 0, true),
('Laundry', 'laundry', 1, true),
('Pressed / Ironed', 'pressed_ironed', 2, true),
('Repairing', 'repairing', 3, true),
('Other', 'other', 4, true);

-- Insert master service items
WITH category_ids AS (
  SELECT id, slug FROM public.master_service_categories
)
INSERT INTO public.master_service_items (category_id, name, price, icon, display_order, active)
SELECT 
  c.id,
  items.name,
  items.price,
  items.icon,
  items.display_order,
  true
FROM category_ids c
CROSS JOIN LATERAL (
  VALUES 
    -- Dry Cleaning items
    ('T-Shirts', 2.50, '👕', 0),
    ('Pants', 3.00, '👖', 1),
    ('Dresses', 4.00, '👗', 2),
    ('Shirts', 2.75, '👔', 3),
    ('Skirts', 2.25, '👔', 4),
    ('Jackets', 5.50, '🧥', 5),
    ('Suits', 8.00, '🤵', 6),
    ('Abayas (Haramats)', 6.00, '👘', 7),
    ('Coats', 7.00, '🧥', 8),
    ('Blazers', 4.50, '🤵', 9)
) AS items(name, price, icon, display_order)
WHERE c.slug = 'dry_cleaning'

UNION ALL

SELECT 
  c.id,
  items.name,
  items.price,
  items.icon,
  items.display_order,
  true
FROM category_ids c
CROSS JOIN LATERAL (
  VALUES 
    -- Laundry items
    ('T-Shirts', 1.50, '👕', 0),
    ('Pants', 2.00, '👖', 1),
    ('Dresses', 2.50, '👗', 2),
    ('Shirts', 1.75, '👔', 3),
    ('Skirts', 1.25, '👔', 4),
    ('Jackets', 3.50, '🧥', 5),
    ('Bedsheets', 3.00, '🛏️', 6),
    ('Towels', 1.00, '🏖️', 7),
    ('Undergarments', 1.00, '👙', 8),
    ('Sportswear', 2.00, '🏃', 9),
    ('Abayas (Haramats)', 4.00, '👘', 10)
) AS items(name, price, icon, display_order)
WHERE c.slug = 'laundry'

UNION ALL

SELECT 
  c.id,
  items.name,
  items.price,
  items.icon,
  items.display_order,
  true
FROM category_ids c
CROSS JOIN LATERAL (
  VALUES 
    -- Pressed / Ironed items
    ('Shirts', 1.00, '👔', 0),
    ('Pants', 1.25, '👖', 1),
    ('Dresses', 1.50, '👗', 2),
    ('Uniforms', 2.00, '👕', 3),
    ('Tablecloths', 2.50, '🍽️', 4),
    ('Abayas (Haramats)', 2.00, '👘', 5)
) AS items(name, price, icon, display_order)
WHERE c.slug = 'pressed_ironed'

UNION ALL

SELECT 
  c.id,
  items.name,
  items.price,
  items.icon,
  items.display_order,
  true
FROM category_ids c
CROSS JOIN LATERAL (
  VALUES 
    -- Repairing items
    ('Zipper Replacement', 3.00, '🔧', 0),
    ('Button Fixing', 1.50, '🔘', 1),
    ('Hemming', 2.50, '✂️', 2),
    ('Stitch Repair', 2.00, '🪡', 3),
    ('Patch Work', 4.00, '🧵', 4),
    ('Length Adjustment', 3.50, '📏', 5)
) AS items(name, price, icon, display_order)
WHERE c.slug = 'repairing'

UNION ALL

SELECT 
  c.id,
  items.name,
  items.price,
  items.icon,
  items.display_order,
  true
FROM category_ids c
CROSS JOIN LATERAL (
  VALUES 
    -- Other items
    ('Blankets', 5.00, '🛏️', 0),
    ('Pillows', 3.00, '🛏️', 1),
    ('Curtains', 4.50, '🪟', 2),
    ('Rugs', 6.00, '🏠', 3),
    ('Carpet Pieces', 8.00, '🏠', 4),
    ('Baby Clothes', 1.50, '👶', 5),
    ('Prayer Mats (Sajjada)', 4.00, '🕌', 6),
    ('Abayas (Haramats)', 5.00, '👘', 7)
) AS items(name, price, icon, display_order)
WHERE c.slug = 'other';
