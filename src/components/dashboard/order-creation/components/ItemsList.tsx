
import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ItemCard } from './ItemCard';
import { OrderItem } from '../types/orderTypes';

interface ItemsListProps {
  selectedService: string;
  searchTerm: string;
  orderItems: OrderItem[];
  onQuantityChange: (itemId: string, change: number) => void;
  serviceItems: any[];
  services: any[];
}

export const ItemsList: React.FC<ItemsListProps> = ({
  selectedService,
  searchTerm,
  orderItems,
  onQuantityChange,
  serviceItems,
  services
}) => {
  const getItemQuantity = (itemId: string) => {
    const item = orderItems.find(i => i.id === itemId);
    return item ? item.quantity : 0;
  };

  // Find the selected service to get its ID
  const selectedServiceData = services.find(s => s.slug === selectedService);
  const serviceId = selectedServiceData?.id;

  // Filter items by service ID and search term
  const currentItems = serviceItems.filter(item => 
    item.service_id === serviceId &&
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ScrollArea className="flex-1 px-4">
      <div className="space-y-4 pb-32">
        {currentItems.map((item) => (
          <ItemCard
            key={item.id}
            item={{
              id: item.id,
              name: item.name,
              price: Number(item.price),
              icon: item.icon || '📦'
            }}
            quantity={getItemQuantity(item.id)}
            onQuantityChange={onQuantityChange}
          />
        ))}
        {currentItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No items found for this service.</p>
          </div>
        )}
      </div>
    </ScrollArea>
  );
};
