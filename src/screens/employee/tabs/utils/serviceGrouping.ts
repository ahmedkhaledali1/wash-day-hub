

export const getGroupedItemsDisplay = (items: any[]) => {
  if (!Array.isArray(items) || items.length === 0) {
    return 'No items';
  }

  console.log('Order items for debugging:', items);

  // Define service order and mapping - updated to include all service types
  const serviceOrder = ['dry_cleaning', 'laundry', 'ironing', 'alterations', 'shoe_repair', 'other'];
  const serviceNames: Record<string, string> = {
    dry_cleaning: 'Dry Cleaning',
    laundry: 'Laundry',
    ironing: 'Ironing',
    alterations: 'Alterations',
    shoe_repair: 'Shoe Repair',
    other: 'Other',
    // Add aliases for common variations
    pressed_ironed: 'Ironing',
    repairing: 'Alterations'
  };

  // Function to identify service from item properties
  const identifyService = (item: any): string => {
    console.log('Identifying service for item:', item);
    
    // Check if service field exists and is valid
    if (item.service && serviceNames[item.service]) {
      console.log('Found service field:', item.service);
      return item.service;
    }
    
    // Check if service_type field exists
    if (item.service_type && serviceNames[item.service_type]) {
      console.log('Found service_type field:', item.service_type);
      return item.service_type;
    }
    
    // Check for selectedService field (common in order creation)
    if (item.selectedService && serviceNames[item.selectedService]) {
      console.log('Found selectedService field:', item.selectedService);
      return item.selectedService;
    }
    
    // Check for type field that might contain service info
    if (item.type && serviceNames[item.type]) {
      console.log('Found type field matching service:', item.type);
      return item.type;
    }
    
    // Check for category field
    if (item.category && serviceNames[item.category]) {
      console.log('Found category field matching service:', item.category);
      return item.category;
    }
    
    // Try to infer from item name or type
    const itemName = (item.name || item.type || item.description || '').toLowerCase();
    console.log('Trying to infer from item name:', itemName);
    
    if (itemName.includes('dry clean') || itemName.includes('dry-clean') || itemName.includes('drycleaning')) {
      console.log('Inferred dry_cleaning from name');
      return 'dry_cleaning';
    }
    if (itemName.includes('laundry') || itemName.includes('wash') || itemName.includes('washing')) {
      console.log('Inferred laundry from name');
      return 'laundry';
    }
    if (itemName.includes('iron') || itemName.includes('press') || itemName.includes('ironing') || itemName.includes('pressed')) {
      console.log('Inferred ironing from name');
      return 'ironing';
    }
    if (itemName.includes('alter') || itemName.includes('tailor') || itemName.includes('alteration') || itemName.includes('repair')) {
      console.log('Inferred alterations from name');
      return 'alterations';
    }
    if (itemName.includes('shoe') || itemName.includes('shoe repair')) {
      console.log('Inferred shoe_repair from name');
      return 'shoe_repair';
    }
    if (itemName.includes('other')) {
      console.log('Inferred other from name');
      return 'other';
    }
    
    // Log the item to help debug what fields are available
    console.log('Item fields for service identification:', item);
    console.log('Could not identify service for item. All item properties:', Object.keys(item));
    console.log('Item values:', item);
    
    // Default to 'other' instead of dry_cleaning to avoid confusion
    console.log('Defaulting to other');
    return 'other';
  };
  
  // Group items by service and count quantities
  const groupedItems = items.reduce((acc, item) => {
    const service = identifyService(item);
    if (!acc[service]) {
      acc[service] = 0;
    }
    acc[service] += item.quantity || 1;
    return acc;
  }, {} as Record<string, number>);

  console.log('Grouped items result:', groupedItems);

  // Sort services according to predefined order
  const sortedServices = Object.keys(groupedItems).sort((a, b) => {
    const indexA = serviceOrder.indexOf(a);
    const indexB = serviceOrder.indexOf(b);
    
    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB;
    }
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    return a.localeCompare(b);
  });

  console.log('Number of different services:', sortedServices.length);

  // Conditional display based on number of SERVICES (not total items)
  if (sortedServices.length <= 2) {
    // Show detailed service information for 1-2 services
    const result = sortedServices.map(service => 
      `${serviceNames[service] || service} ${groupedItems[service]}`
    ).join(', ');
    
    console.log('Final display result (detailed):', result);
    return result;
  } else {
    // Show generic "Items: X" for 3+ different services
    const totalItems = sortedServices.reduce((sum, service) => sum + groupedItems[service], 0);
    const result = `Items: ${totalItems}`;
    
    console.log('Final display result (generic):', result);
    return result;
  }
};

