
import React from 'react';
import { Button } from '@/components/ui/button';
import { Minus } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  service?: string;
}

interface EditableOrderItemsSectionProps {
  items: OrderItem[];
  onQuantityChange: (itemId: string, newQuantity: number) => void;
}

export const EditableOrderItemsSection: React.FC<EditableOrderItemsSectionProps> = ({
  items,
  onQuantityChange
}) => {
  // Define service order to maintain consistency - same as OrderItemsSection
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

  // Sort services according to predefined order - same as OrderItemsSection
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
      <h2 className="text-lg font-semibold mb-4">Order Items (Editing)</h2>
      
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
                <div key={`${service}-${index}`} className="flex justify-between items-center py-2 bg-gray-50 px-3 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-base text-black">{item.name}</p>
                    <p className="text-sm text-gray-500 mt-1">Quantity: {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-base text-black">${(item.price * item.quantity).toFixed(2)}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                      className="h-8 w-8 rounded-full border-gray-300 hover:bg-red-50 hover:border-red-300"
                    >
                      <Minus className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
