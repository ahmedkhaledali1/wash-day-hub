
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Filter, X, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

export interface AdvancedFilters {
  paymentStatus: 'all' | 'paid' | 'unpaid' | 'partial';
  paymentMethod: 'all' | 'cash' | 'credit_card' | 'bank_transfer' | 'digital_wallet';
  paymentTiming: 'all' | 'pay_now' | 'pay_later';
  customerType: 'all' | 'assigned' | 'unassigned';
  amountRange: {
    min: number | null;
    max: number | null;
  };
  dateRange: {
    from: Date | null;
    to: Date | null;
  };
}

export interface OrderFilterType {
  basic: 'late' | 'in_progress' | 'ready';
  advanced: AdvancedFilters;
}

interface AdvancedOrderFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  advancedFilters: AdvancedFilters;
  onAdvancedFiltersChange: (filters: AdvancedFilters) => void;
  counts: {
    late: number;
    in_progress: number;
    ready: number;
  };
}

export const AdvancedOrderFilters: React.FC<AdvancedOrderFiltersProps> = ({
  activeFilter,
  onFilterChange,
  advancedFilters,
  onAdvancedFiltersChange,
  counts
}) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const basicFilters = [
    { key: 'late', label: 'Late', count: counts.late, color: 'bg-red-100 text-red-800' },
    { key: 'in_progress', label: 'In Progress', count: counts.in_progress, color: 'bg-blue-100 text-blue-800' },
    { key: 'ready', label: 'Ready', count: counts.ready, color: 'bg-green-100 text-green-800' },
  ];

  const hasAdvancedFilters = () => {
    return advancedFilters.paymentStatus !== 'all' ||
           advancedFilters.paymentMethod !== 'all' ||
           advancedFilters.paymentTiming !== 'all' ||
           advancedFilters.customerType !== 'all' ||
           advancedFilters.amountRange.min !== null ||
           advancedFilters.amountRange.max !== null ||
           advancedFilters.dateRange.from !== null ||
           advancedFilters.dateRange.to !== null;
  };

  const clearAdvancedFilters = () => {
    onAdvancedFiltersChange({
      paymentStatus: 'all',
      paymentMethod: 'all',
      paymentTiming: 'all',
      customerType: 'all',
      amountRange: { min: null, max: null },
      dateRange: { from: null, to: null }
    });
  };

  const updateAdvancedFilter = <K extends keyof AdvancedFilters>(
    key: K,
    value: AdvancedFilters[K]
  ) => {
    onAdvancedFiltersChange({
      ...advancedFilters,
      [key]: value
    });
  };

  return (
    <div className="space-y-4">
      {/* Basic Filters */}
      <div className="flex gap-2 flex-wrap">
        {basicFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => onFilterChange(filter.key)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              activeFilter === filter.key
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background hover:bg-muted'
            }`}
          >
            <span className="font-medium">{filter.label}</span>
            <Badge 
              variant="secondary" 
              className={`${activeFilter === filter.key ? 'bg-primary-foreground/20' : filter.color}`}
            >
              {filter.count}
            </Badge>
          </button>
        ))}

        {/* Advanced Filters Button */}
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className={`${hasAdvancedFilters() ? 'border-primary bg-primary/10' : ''}`}
            >
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
              {hasAdvancedFilters() && (
                <Badge variant="secondary" className="ml-2 bg-primary text-primary-foreground">
                  Active
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96 p-4" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Advanced Filters</h4>
                {hasAdvancedFilters() && (
                  <Button variant="ghost" size="sm" onClick={clearAdvancedFilters}>
                    <X className="h-4 w-4 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>

              <Separator />

              {/* Payment Status */}
              <div className="space-y-2">
                <Label>Payment Status</Label>
                <Select 
                  value={advancedFilters.paymentStatus} 
                  onValueChange={(value: any) => updateAdvancedFilter('paymentStatus', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payments</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="partial">Partially Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select 
                  value={advancedFilters.paymentMethod} 
                  onValueChange={(value: any) => updateAdvancedFilter('paymentMethod', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="digital_wallet">Digital Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Customer Type */}
              <div className="space-y-2">
                <Label>Customer Assignment</Label>
                <Select 
                  value={advancedFilters.customerType} 
                  onValueChange={(value: any) => updateAdvancedFilter('customerType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="assigned">With Customer</SelectItem>
                    <SelectItem value="unassigned">Without Customer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Amount Range */}
              <div className="space-y-2">
                <Label>Order Amount Range</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={advancedFilters.amountRange.min || ''}
                    onChange={(e) => updateAdvancedFilter('amountRange', {
                      ...advancedFilters.amountRange,
                      min: e.target.value ? parseFloat(e.target.value) : null
                    })}
                  />
                  <Input
                    type="number"
                    placeholder="Max"
                    value={advancedFilters.amountRange.max || ''}
                    onChange={(e) => updateAdvancedFilter('amountRange', {
                      ...advancedFilters.amountRange,
                      max: e.target.value ? parseFloat(e.target.value) : null
                    })}
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="space-y-2">
                <Label>Date Range</Label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {advancedFilters.dateRange.from ? format(advancedFilters.dateRange.from, 'MMM dd') : 'From'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={advancedFilters.dateRange.from || undefined}
                        onSelect={(date) => updateAdvancedFilter('dateRange', {
                          ...advancedFilters.dateRange,
                          from: date || null
                        })}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                  
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {advancedFilters.dateRange.to ? format(advancedFilters.dateRange.to, 'MMM dd') : 'To'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={advancedFilters.dateRange.to || undefined}
                        onSelect={(date) => updateAdvancedFilter('dateRange', {
                          ...advancedFilters.dateRange,
                          to: date || null
                        })}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <Separator />

              <Button 
                onClick={() => setIsPopoverOpen(false)}
                className="w-full"
              >
                Apply Filters
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Active Filter Badges */}
      {hasAdvancedFilters() && (
        <div className="flex flex-wrap gap-2">
          {advancedFilters.paymentStatus !== 'all' && (
            <Badge variant="secondary" className="gap-1">
              Payment: {advancedFilters.paymentStatus}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateAdvancedFilter('paymentStatus', 'all')}
              />
            </Badge>
          )}
          {advancedFilters.paymentMethod !== 'all' && (
            <Badge variant="secondary" className="gap-1">
              Method: {advancedFilters.paymentMethod}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateAdvancedFilter('paymentMethod', 'all')}
              />
            </Badge>
          )}
          {advancedFilters.customerType !== 'all' && (
            <Badge variant="secondary" className="gap-1">
              Customer: {advancedFilters.customerType}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateAdvancedFilter('customerType', 'all')}
              />
            </Badge>
          )}
          {(advancedFilters.amountRange.min !== null || advancedFilters.amountRange.max !== null) && (
            <Badge variant="secondary" className="gap-1">
              Amount: ${advancedFilters.amountRange.min || 0} - ${advancedFilters.amountRange.max || '∞'}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateAdvancedFilter('amountRange', { min: null, max: null })}
              />
            </Badge>
          )}
          {(advancedFilters.dateRange.from || advancedFilters.dateRange.to) && (
            <Badge variant="secondary" className="gap-1">
              Date: {advancedFilters.dateRange.from ? format(advancedFilters.dateRange.from, 'MMM dd') : '∞'} - {advancedFilters.dateRange.to ? format(advancedFilters.dateRange.to, 'MMM dd') : '∞'}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateAdvancedFilter('dateRange', { from: null, to: null })}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};
