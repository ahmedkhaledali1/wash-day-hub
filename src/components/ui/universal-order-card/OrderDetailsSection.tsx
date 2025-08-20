
import React from 'react';
import { formatShortDate } from './utils';
import { getGroupedItemsDisplay } from '@/screens/employee/tabs/utils/serviceGrouping';

interface OrderDetailsSectionProps {
  items: any[];
  createdAt: string;
  readyDate: string | null;
}

export const OrderDetailsSection: React.FC<OrderDetailsSectionProps> = ({
  items,
  createdAt,
  readyDate
}) => {
  return (
    <>
      {/* Items */}
      <p className="text-xs text-muted-foreground mb-2 truncate">
        {getGroupedItemsDisplay(items)}
      </p>

      {/* Dates Row */}
      <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
        <span>Created: {formatShortDate(createdAt)}</span>
        {readyDate && (
          <span>Ready: {formatShortDate(readyDate)}</span>
        )}
      </div>
    </>
  );
};
