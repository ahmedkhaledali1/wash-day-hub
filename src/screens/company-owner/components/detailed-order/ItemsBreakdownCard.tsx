
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package } from 'lucide-react';
import { formatCurrency } from './utils/orderUtils';

interface ItemsBreakdownCardProps {
  order: any;
  subtotal: number;
  adjustment: number;
  total: number;
}

export const ItemsBreakdownCard: React.FC<ItemsBreakdownCardProps> = ({ 
  order, 
  subtotal, 
  adjustment, 
  total 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-4 w-4" />
          Items Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        {Array.isArray(order.items) && order.items.length > 0 ? (
          <div className="space-y-3">
            {order.items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{item.name || 'Unknown Item'}</p>
                  <p className="text-sm text-gray-500">
                    Service: {item.service || 'N/A'} | Price: {formatCurrency(item.price || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">Qty: {item.quantity || 0}</p>
                  <p className="text-sm text-gray-500">
                    Total: {formatCurrency((item.price || 0) * (item.quantity || 0))}
                  </p>
                </div>
              </div>
            ))}
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {adjustment !== 0 && (
                <div className="flex justify-between">
                  <span>Adjustment:</span>
                  <span className={adjustment > 0 ? 'text-green-600' : 'text-red-600'}>
                    {adjustment > 0 ? '+' : ''}{formatCurrency(adjustment)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">No items found</p>
        )}
      </CardContent>
    </Card>
  );
};
