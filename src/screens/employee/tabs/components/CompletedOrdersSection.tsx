
import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CompletedOrdersSectionProps {
  title: string;
  count: number;
  onFilterClick: () => void;
  children: React.ReactNode;
}

export const CompletedOrdersSection: React.FC<CompletedOrdersSectionProps> = ({
  title,
  count,
  onFilterClick,
  children
}) => {
  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <span className="text-sm text-muted-foreground">({count})</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onFilterClick}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>

      {/* Orders Content */}
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
};
