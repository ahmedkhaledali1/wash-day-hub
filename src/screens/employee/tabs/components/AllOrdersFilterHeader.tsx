
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter } from 'lucide-react';
import { EnhancedAdvancedFiltersModal, EnhancedAdvancedFilters } from './EnhancedAdvancedFiltersModal';

interface AllOrdersFilterHeaderProps {
  filters: EnhancedAdvancedFilters;
  onFiltersChange: (filters: EnhancedAdvancedFilters) => void;
  companyId: string;
  hasEnhancedFilters: boolean;
}

export const AllOrdersFilterHeader: React.FC<AllOrdersFilterHeaderProps> = ({
  filters,
  onFiltersChange,
  companyId,
  hasEnhancedFilters
}) => {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-bold">All Orders</h2>
      <EnhancedAdvancedFiltersModal
        filters={filters}
        onFiltersChange={onFiltersChange}
        companyId={companyId}
      >
        <Button 
          variant="outline" 
          size="sm"
          className={`${hasEnhancedFilters ? 'border-primary bg-primary/10' : ''}`}
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {hasEnhancedFilters && (
            <Badge variant="secondary" className="ml-2 bg-primary text-primary-foreground">
              Active
            </Badge>
          )}
        </Button>
      </EnhancedAdvancedFiltersModal>
    </div>
  );
};
