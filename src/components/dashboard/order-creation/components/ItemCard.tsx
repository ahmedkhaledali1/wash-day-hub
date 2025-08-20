
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Minus } from 'lucide-react';

interface ServiceItem {
  id: string;
  name: string;
  price: number;
  icon: string;
}

interface ItemCardProps {
  item: ServiceItem;
  quantity: number;
  onQuantityChange: (itemId: string, change: number) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, quantity, onQuantityChange }) => {
  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-2xl">
          {item.icon}
        </div>
        <div>
          <p className="font-medium text-gray-900">{item.name}</p>
          <p className="text-sm text-gray-500">JOD {item.price.toFixed(2)}</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <Button
          size="icon"
          variant="outline"
          onClick={() => onQuantityChange(item.id, -1)}
          disabled={quantity === 0}
          className="h-8 w-8 rounded-full border-gray-200 hover:bg-gray-50 disabled:opacity-30"
        >
          <Minus className="h-4 w-4 text-gray-600" />
        </Button>
        <span className="w-8 text-center font-medium text-gray-900">{quantity}</span>
        <Button
          size="icon"
          variant="outline"
          onClick={() => onQuantityChange(item.id, 1)}
          className="h-8 w-8 rounded-full border-gray-200 hover:bg-gray-50"
        >
          <Plus className="h-4 w-4 text-gray-600" />
        </Button>
      </div>
    </div>
  );
};
