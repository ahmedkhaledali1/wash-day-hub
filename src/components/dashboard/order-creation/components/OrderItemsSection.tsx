
import React from 'react';

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  service?: string;
}

interface OrderItemsSectionProps {
  items: OrderItem[];
  adjustment: number;
}

export const OrderItemsSection: React.FC<OrderItemsSectionProps> = ({
  items,
  adjustment
}) => {
  // Define service order to maintain consistency
  const serviceOrder = ['dry_cleaning', 'laundry', 'ironing', 'alterations', 'shoe_repair'];
  
  // Group items by service and maintain original order
  const groupedItems = items.reduce((acc, item) => {
    const service = item.service || 'other';
    if (!acc[service]) {
      acc[service] = [];
    }
    acc[service].push(item);
    return acc;
  }, {} as Record<string, OrderItem[]>);

  // Sort services according to predefined order
  const sortedServices = Object.keys(groupedItems).sort((a, b) => {
    const indexA = serviceOrder.indexOf(a);
    const indexB = serviceOrder.indexOf(b);
    
    // If both services are in the predefined order, sort by their index
    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB;
    }
    // If only one is in the predefined order, prioritize it
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    // If neither is in the predefined order, sort alphabetically
    return a.localeCompare(b);
  });

  const getServiceDisplayName = (serviceId: string) => {
    const serviceNames: Record<string, string> = {
      dry_cleaning: 'Dry Cleaning',
      laundry: 'Laundry',
      ironing: 'Ironing',
      alterations: 'Alterations',
      shoe_repair: 'Shoe Repair',
      other: 'Other'
    };
    return serviceNames[serviceId] || serviceId;
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Order Items</h2>
      
      <div className="space-y-4">
        {sortedServices.map((service) => (
          <div key={service} className="space-y-2">
            {/* Service Header */}
            <h4 className="font-medium text-gray-800 text-sm uppercase tracking-wide border-b border-gray-200 pb-1">
              {getServiceDisplayName(service)}
            </h4>
            
            {/* Service Items */}
            <div className="space-y-2 ml-2">
              {groupedItems[service].map((item, index) => (
                <div key={`${service}-${index}`} className="flex justify-between items-start py-1">
                  <div className="flex-1">
                    <p className="font-medium text-base text-black">{item.name}</p>
                    <p className="text-sm text-gray-500 mt-1">Quantity: {item.quantity}</p>
                  </div>
                  <span className="font-medium text-base text-black">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
