
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { EnhancedAdvancedFilters } from './EnhancedAdvancedFiltersModal';

interface ActiveFilterTagsProps {
  filters: EnhancedAdvancedFilters;
  onRemoveFilter: (filterType: string, value?: string) => void;
  onClearAll: () => void;
}

export const ActiveFilterTags: React.FC<ActiveFilterTagsProps> = ({
  filters,
  onRemoveFilter,
  onClearAll
}) => {
  const getActiveFilters = () => {
    const activeFilters: Array<{ type: string; label: string; value?: string }> = [];

    // Order Status filters
    if (filters.orderStatuses.length > 0) {
      filters.orderStatuses.forEach(status => {
        activeFilters.push({
          type: 'orderStatus',
          label: `Status: ${status}`,
          value: status
        });
      });
    }

    // Sub Status filters
    if (filters.subStatuses.length > 0) {
      filters.subStatuses.forEach(subStatus => {
        activeFilters.push({
          type: 'subStatus',
          label: `Sub-Status: ${subStatus}`,
          value: subStatus
        });
      });
    }

    // Payment Status
    if (filters.paymentStatus !== 'all') {
      activeFilters.push({
        type: 'paymentStatus',
        label: `Payment: ${filters.paymentStatus}`
      });
    }

    // Payment Method filters
    if (filters.paymentMethod.length > 0) {
      filters.paymentMethod.forEach(method => {
        activeFilters.push({
          type: 'paymentMethod',
          label: `Method: ${method}`,
          value: method
        });
      });
    }

    // Payment Timing
    if (filters.paymentTiming !== 'all') {
      activeFilters.push({
        type: 'paymentTiming',
        label: `Timing: ${filters.paymentTiming.replace('_', ' ')}`
      });
    }

    // Customer Type
    if (filters.customerType !== 'all') {
      activeFilters.push({
        type: 'customerType',
        label: `Customer: ${filters.customerType}`
      });
    }

    // Amount Range
    if (filters.amountRange.min !== null || filters.amountRange.max !== null) {
      const min = filters.amountRange.min || 0;
      const max = filters.amountRange.max || '∞';
      activeFilters.push({
        type: 'amountRange',
        label: `Amount: $${min} - $${max}`
      });
    }

    // Adjustment Filter
    if (filters.adjustmentFilter !== 'all') {
      activeFilters.push({
        type: 'adjustmentFilter',
        label: `Adjustments: ${filters.adjustmentFilter.replace('_', ' ')}`
      });
    }

    // Date Range
    if (filters.dateRange.from !== null || filters.dateRange.to !== null) {
      const from = filters.dateRange.from ? filters.dateRange.from.toLocaleDateString() : 'Start';
      const to = filters.dateRange.to ? filters.dateRange.to.toLocaleDateString() : 'End';
      activeFilters.push({
        type: 'dateRange',
        label: `Date: ${from} - ${to}`
      });
    }

    // Ready Date Filter
    if (filters.readyDateFilter !== 'all') {
      let label = `Ready: ${filters.readyDateFilter.replace('_', ' ')}`;
      if (filters.readyDateFilter === 'custom' && filters.readyDateRange.from && filters.readyDateRange.to) {
        const from = filters.readyDateRange.from.toLocaleDateString();
        const to = filters.readyDateRange.to.toLocaleDateString();
        label = `Ready: ${from} - ${to}`;
      }
      activeFilters.push({
        type: 'readyDateFilter',
        label
      });
    }

    return activeFilters;
  };

  const handleRemoveFilter = (filterType: string, value?: string) => {
    onRemoveFilter(filterType, value);
  };

  const activeFilters = getActiveFilters();

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Active Filters:</span>
      <div className="flex items-center gap-2 min-w-0">
        {activeFilters.map((filter, index) => (
          <Badge
            key={`${filter.type}-${filter.value || index}`}
            variant="secondary"
            className="flex items-center gap-1 text-xs pr-1 whitespace-nowrap shrink-0"
          >
            <span className="truncate">{filter.label}</span>
            <button
              onClick={() => handleRemoveFilter(filter.type, filter.value)}
              className="hover:bg-muted rounded-full p-0.5 ml-1"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        <button
          onClick={onClearAll}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap shrink-0"
        >
          Clear All
        </button>
      </div>
    </div>
  );
};
