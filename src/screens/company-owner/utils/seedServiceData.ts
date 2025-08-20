
import { supabase } from '@/integrations/supabase/client';

export const seedServiceData = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) throw new Error('Company not found');

    const companyId = profile.company_id;

    console.log('Seeding service data for company:', companyId);

    // Fetch master service categories
    const { data: masterCategories, error: categoriesError } = await supabase
      .from('master_service_categories')
      .select('*')
      .eq('active', true)
      .order('display_order', { ascending: true });

    if (categoriesError) throw categoriesError;

    // Fetch master service items
    const { data: masterItems, error: itemsError } = await supabase
      .from('master_service_items')
      .select('*')
      .eq('active', true)
      .order('display_order', { ascending: true });

    if (itemsError) throw itemsError;

    console.log('Master categories:', masterCategories);
    console.log('Master items:', masterItems);

    // Get existing company services
    const { data: existingServices } = await supabase
      .from('company_services')
      .select('*')
      .eq('company_id', companyId);

    const existingServiceSlugs = existingServices?.map(s => s.slug) || [];
    
    // Create service ID mapping for existing services
    const serviceIdMap: Record<string, string> = {};
    existingServices?.forEach(service => {
      serviceIdMap[service.slug] = service.id;
    });

    // Insert missing service categories - ALL SET AS ACTIVE
    const missingServices = masterCategories?.filter(
      category => !existingServiceSlugs.includes(category.slug)
    ) || [];

    if (missingServices.length > 0) {
      const { data: insertedServices, error: servicesError } = await supabase
        .from('company_services')
        .insert(
          missingServices.map(category => ({
            company_id: companyId,
            name: category.name,
            slug: category.slug,
            display_order: category.display_order,
            active: true // FIXED: All services are now created as active
          }))
        )
        .select();

      if (servicesError) throw servicesError;

      // Add newly inserted services to the mapping
      insertedServices?.forEach(service => {
        serviceIdMap[service.slug] = service.id;
      });
    }

    // Get existing service items
    const { data: existingItems } = await supabase
      .from('company_service_items')
      .select('*')
      .eq('company_id', companyId);

    const existingItemNames = new Set(
      existingItems?.map(item => `${item.service_id}-${item.name}`) || []
    );

    // Prepare service items for insertion (only missing ones) - ALL SET AS ACTIVE
    const itemsToInsert: any[] = [];
    
    // Group master items by category
    const itemsByCategory: Record<string, any[]> = {};
    masterItems?.forEach(item => {
      if (!itemsByCategory[item.category_id]) {
        itemsByCategory[item.category_id] = [];
      }
      itemsByCategory[item.category_id].push(item);
    });

    // Map master categories to company services and add items
    masterCategories?.forEach(masterCategory => {
      const serviceId = serviceIdMap[masterCategory.slug];
      const categoryItems = itemsByCategory[masterCategory.id] || [];
      
      if (serviceId) {
        categoryItems.forEach((item) => {
          const itemKey = `${serviceId}-${item.name}`;
          if (!existingItemNames.has(itemKey)) {
            itemsToInsert.push({
              company_id: companyId,
              service_id: serviceId,
              name: item.name,
              price: item.price,
              icon: item.icon,
              display_order: item.display_order,
              active: true // FIXED: All items are now created as active
            });
          }
        });
      }
    });

    // Insert missing service items
    if (itemsToInsert.length > 0) {
      const { error: itemsError } = await supabase
        .from('company_service_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;
    }

    // Update seed history
    const { error: historyError } = await supabase
      .from('company_seed_history')
      .upsert({
        company_id: companyId,
        last_seeded_at: new Date().toISOString(),
        services_added: missingServices.length,
        items_added: itemsToInsert.length,
        master_data_version: new Date().toISOString()
      });

    if (historyError) throw historyError;

    console.log(`Service data seeded successfully. Added ${missingServices.length} services and ${itemsToInsert.length} items. All services and items are set as ACTIVE.`);
  } catch (error) {
    console.error('Error seeding service data:', error);
    throw error;
  }
};
