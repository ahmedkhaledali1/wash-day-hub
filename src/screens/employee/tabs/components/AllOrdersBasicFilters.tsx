
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface FilterOption {
  key: string;
  label: string;
  count: number;
  color: string;
}

interface AllOrdersBasicFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  orderCounts: {
    all_orders: number;
    late: number;
    pending: number;
    in_progress: number;
    ready: number;
    completed: number;
    others: number;
  };
}

export const AllOrdersBasicFilters: React.FC<AllOrdersBasicFiltersProps> = ({
  activeFilter,
  onFilterChange,
  orderCounts
}) => {
  const basicFilters: FilterOption[] = [
    { key: 'all_orders', label: 'All Orders', count: orderCounts.all_orders, color: 'bg-gray-100 text-gray-800' },
    { key: 'late', label: 'Late', count: orderCounts.late, color: 'bg-red-100 text-red-800' },
    { key: 'pending', label: 'Pending', count: orderCounts.pending, color: 'bg-yellow-100 text-yellow-800' },
    { key: 'in_progress', label: 'In Progress', count: orderCounts.in_progress, color: 'bg-blue-100 text-blue-800' },
    { key: 'ready', label: 'Ready', count: orderCounts.ready, color: 'bg-green-100 text-green-800' },
    { key: 'completed', label: 'Completed', count: orderCounts.completed, color: 'bg-emerald-100 text-emerald-800' },
    { key: 'others', label: 'Others', count: orderCounts.others, color: 'bg-purple-100 text-purple-800' },
  ];

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-2 pb-2">
        {basicFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => onFilterChange(filter.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all shrink-0 ${
              activeFilter === filter.key
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background hover:bg-muted'
            }`}
          >
            <span className="font-medium text-sm">{filter.label}</span>
            <Badge 
              variant="secondary" 
              className={`text-xs ${activeFilter === filter.key ? 'bg-primary-foreground/20' : filter.color}`}
            >
              {filter.count}
            </Badge>
          </button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};
