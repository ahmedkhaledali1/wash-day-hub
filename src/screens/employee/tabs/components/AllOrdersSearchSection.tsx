
import React from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface AllOrdersSearchSectionProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export const AllOrdersSearchSection: React.FC<AllOrdersSearchSectionProps> = ({
  searchTerm,
  onSearchChange
}) => {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        placeholder="Search by customer, order number, or items..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-10 h-12 bg-muted/50 border-0 text-base"
      />
    </div>
  );
};
