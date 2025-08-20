
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package } from 'lucide-react';
import { getGroupedItemsDisplay } from '../../tabs/utils/serviceGrouping';

interface EmployeeItemsCardProps {
  items: any[];
}

export const EmployeeItemsCard: React.FC<EmployeeItemsCardProps> = ({ items }) => {
  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Package className="h-5 w-5" />
          Items ({Array.isArray(items) ? items.length : 0})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {Array.isArray(items) && items.length > 0 ? (
          <div className="space-y-3">
            <div className="text-sm font-medium text-gray-700 mb-2">
              {getGroupedItemsDisplay(items)}
            </div>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">{formatCurrency(item.price * item.quantity)}</p>
                    <p className="text-xs text-gray-600">{formatCurrency(item.price)} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No items</p>
        )}
      </CardContent>
    </Card>
  );
};
