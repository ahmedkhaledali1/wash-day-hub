
import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PendingOrdersAdvancedFilters } from './PendingOrdersAdvancedFilters';
import { EnhancedAdvancedFilters } from './EnhancedAdvancedFiltersModal';

interface PendingOrdersFilterButtonProps {
  filters: EnhancedAdvancedFilters;
  onFiltersChange: (filters: EnhancedAdvancedFilters) => void;
  companyId: string;
}

export const PendingOrdersFilterButton: React.FC<PendingOrdersFilterButtonProps> = ({
  filters,
  onFiltersChange,
  companyId
}) => {
  // Count active filters
  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.orderStatuses.length > 0) count++;
    if (filters.subStatuses.length > 0) count++;
    if (filters.paymentStatus !== 'all') count++;
    if (filters.paymentMethod.length > 0) count++;
    if (filters.paymentTiming !== 'all') count++;
    if (filters.customerType !== 'all') count++;
    if (filters.amountRange.min !== null || filters.amountRange.max !== null) count++;
    if (filters.adjustmentFilter !== 'all') count++;
    if (filters.dateRange.from !== null || filters.dateRange.to !== null) count++;
    if (filters.readyDateFilter !== 'all') count++;
    return count;
  };

  const activeCount = getActiveFilterCount();

  return (
    <PendingOrdersAdvancedFilters
      filters={filters}
      onFiltersChange={onFiltersChange}
      companyId={companyId}
    >
      <Button variant="outline" size="sm" className="relative">
        <Filter className="h-4 w-4 mr-2" />
        Filters
        {activeCount > 0 && (
          <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
            {activeCount}
          </Badge>
        )}
      </Button>
    </PendingOrdersAdvancedFilters>
  );
};
