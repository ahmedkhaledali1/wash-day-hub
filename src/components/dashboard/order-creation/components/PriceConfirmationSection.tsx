
import React from 'react';
import { Input } from '@/components/ui/input';

interface PriceConfirmationSectionProps {
  items: any[];
  adjustment: number;
  onAdjustmentChange: (adjustment: number) => void;
}

export const PriceConfirmationSection: React.FC<PriceConfirmationSectionProps> = ({
  items,
  adjustment,
  onAdjustmentChange
}) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + adjustment;

  // Group items by service
  const groupedItems = items.reduce((acc, item) => {
    const service = item.service || 'Other';
    if (!acc[service]) {
      acc[service] = [];
    }
    acc[service].push(item);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <>
      {/* Price Confirmation Section */}
      <div>
        <h3 className="font-semibold text-lg mb-4 text-gray-900">Price Confirmation</h3>
        
        <div className="space-y-4">
          {Object.entries(groupedItems).map(([service, serviceItems]: [string, any[]]) => (
            <div key={service} className="space-y-2">
              {/* Service Header */}
              <h4 className="font-medium text-gray-800 text-sm uppercase tracking-wide border-b border-gray-200 pb-1">
                {service}
              </h4>
              
              {/* Service Items */}
              <div className="space-y-2 ml-2">
                {serviceItems.map((item, index) => (
                  <div key={`${service}-${index}`} className="flex justify-between items-center py-1">
                    <span className="text-gray-700">{item.name} ({item.quantity})</span>
                    <span className="text-gray-900 font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Adjustment */}
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900">Adjustment</h4>
        <Input
          type="number"
          step="0.01"
          value={adjustment || ''}
          onChange={(e) => onAdjustmentChange(parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="h-12 bg-gray-50 border-gray-200 rounded-lg text-gray-700 placeholder:text-gray-400"
        />
      </div>

      {/* Total */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Total</span>
          <span className="text-lg font-semibold text-gray-900">${total.toFixed(2)}</span>
        </div>
      </div>
    </>
  );
};
