import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { X, Calendar as CalendarIcon, Filter, RotateCcw, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { EnhancedAdvancedFilters } from './EnhancedAdvancedFiltersModal';

interface CompletedOrdersAdvancedFiltersProps {
  filters: EnhancedAdvancedFilters;
  onFiltersChange: (filters: EnhancedAdvancedFilters) => void;
  companyId: string;
  children: React.ReactNode;
}

export const CompletedOrdersAdvancedFilters: React.FC<CompletedOrdersAdvancedFiltersProps> = ({
  filters,
  onFiltersChange,
  companyId,
  children
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<EnhancedAdvancedFilters>(filters);
  const [isOtherSectionOpen, setIsOtherSectionOpen] = useState(false);

  // Fetch order statuses for completed orders only (ready, completed, delivered, picked_up, customer_received)
  const { data: orderStatuses = [] } = useQuery({
    queryKey: ['completedOrderStatuses', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('order_statuses')
        .select('name, slug')
        .eq('company_id', companyId)
        .eq('is_visible', true)
        .in('slug', ['ready', 'completed', 'delivered', 'picked_up', 'customer_received', 'cancelled', 'canceled'])
        .order('display_order');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!companyId
  });

  // Fetch order sub-statuses
  const { data: orderSubStatuses = [] } = useQuery({
    queryKey: ['orderSubStatuses', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('order_sub_statuses')
        .select('name, slug, category, icon')
        .eq('company_id', companyId)
        .eq('is_visible', true)
        .order('category', { ascending: true })
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!companyId
  });

  // Fetch payment methods
  const { data: paymentMethods = [] } = useQuery({
    queryKey: ['paymentMethods', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_payment_methods')
        .select('name')
        .eq('company_id', companyId)
        .eq('enabled', true)
        .order('display_order');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!companyId
  });

  // Group sub-statuses by category
  const subStatusesByCategory = orderSubStatuses.reduce((acc, subStatus) => {
    const category = subStatus.category || 'general';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(subStatus);
    return acc;
  }, {} as Record<string, typeof orderSubStatuses>);

  const updateLocalFilters = <K extends keyof EnhancedAdvancedFilters>(
    key: K,
    value: EnhancedAdvancedFilters[K]
  ) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApplyFilters = () => {
    onFiltersChange(localFilters);
    setIsOpen(false);
  };

  const handleClearFilters = () => {
    const clearedFilters: EnhancedAdvancedFilters = {
      orderStatuses: [],
      subStatuses: [],
      paymentStatus: 'all',
      paymentMethod: [],
      paymentTiming: 'all',
      customerType: 'all',
      amountRange: { min: null, max: null },
      adjustmentFilter: 'all',
      dateRange: { from: null, to: null },
      readyDateFilter: 'all',
      readyDateRange: { from: null, to: null }
    };
    setLocalFilters(clearedFilters);
  };

  const hasFilters = () => {
    return localFilters.orderStatuses.length > 0 ||
           localFilters.subStatuses.length > 0 ||
           localFilters.paymentStatus !== 'all' ||
           localFilters.paymentMethod.length > 0 ||
           localFilters.paymentTiming !== 'all' ||
           localFilters.customerType !== 'all' ||
           localFilters.amountRange.min !== null ||
           localFilters.amountRange.max !== null ||
           localFilters.adjustmentFilter !== 'all' ||
           localFilters.dateRange.from !== null ||
           localFilters.dateRange.to !== null ||
           localFilters.readyDateFilter !== 'all';
  };

  const shouldShowPaymentMethod = localFilters.paymentStatus === 'paid' || localFilters.paymentStatus === 'partial';

  const handleOrderStatusToggle = (status: string) => {
    const currentStatuses = localFilters.orderStatuses;
    if (currentStatuses.includes(status)) {
      const newStatuses = currentStatuses.filter(s => s !== status);
      updateLocalFilters('orderStatuses', newStatuses);
      
      if (status === 'other') {
        updateLocalFilters('subStatuses', []);
        setIsOtherSectionOpen(false);
      }
    } else {
      const newStatuses = [...currentStatuses, status];
      updateLocalFilters('orderStatuses', newStatuses);
      
      if (status === 'other') {
        setIsOtherSectionOpen(true);
      }
    }
  };

  const handleSubStatusToggle = (subStatus: string) => {
    const currentSubStatuses = localFilters.subStatuses;
    if (currentSubStatuses.includes(subStatus)) {
      updateLocalFilters('subStatuses', currentSubStatuses.filter(s => s !== subStatus));
    } else {
      updateLocalFilters('subStatuses', [...currentSubStatuses, subStatus]);
    }
  };

  const handlePaymentMethodToggle = (method: string) => {
    const currentMethods = localFilters.paymentMethod;
    if (currentMethods.includes(method)) {
      updateLocalFilters('paymentMethod', currentMethods.filter(m => m !== method));
    } else {
      updateLocalFilters('paymentMethod', [...currentMethods, method]);
    }
  };

  const formatCategoryName = (category: string) => {
    return category.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  // Reset local filters when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalFilters(filters);
      setIsOtherSectionOpen(filters.orderStatuses.includes('other'));
    }
  }, [isOpen, filters]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Completed Orders Filters
            </span>
            {hasFilters() && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <RotateCcw className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Order Status Section */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-primary">Order Status</h3>
              <div className="grid grid-cols-2 gap-2">
                {orderStatuses.map((status) => (
                  <div key={status.slug} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${status.slug}`}
                      checked={localFilters.orderStatuses.includes(status.slug)}
                      onCheckedChange={() => handleOrderStatusToggle(status.slug)}
                    />
                    <Label 
                      htmlFor={`status-${status.slug}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {status.name}
                    </Label>
                  </div>
                ))}
              </div>

              {/* Other Status Options - Only show when "other" is selected */}
              {localFilters.orderStatuses.includes('other') && Object.keys(subStatusesByCategory).length > 0 && (
                <Collapsible open={isOtherSectionOpen} onOpenChange={setIsOtherSectionOpen} className="mt-4">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between p-2 h-auto border rounded-md">
                      <span className="font-medium text-sm">Other Status Options</span>
                      {isOtherSectionOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 mt-2 p-2">
                    {Object.entries(subStatusesByCategory).map(([category, subStatuses]) => (
                      <div key={category} className="space-y-2">
                        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          {formatCategoryName(category)}
                        </h4>
                        <div className="grid grid-cols-1 gap-1 pl-2">
                          {subStatuses.map((subStatus) => (
                            <div key={subStatus.slug} className="flex items-center space-x-2">
                              <Checkbox
                                id={`substatus-${subStatus.slug}`}
                                checked={localFilters.subStatuses.includes(subStatus.slug)}
                                onCheckedChange={() => handleSubStatusToggle(subStatus.slug)}
                              />
                              <Label 
                                htmlFor={`substatus-${subStatus.slug}`}
                                className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                {subStatus.name}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>

            {/* Payment Information Section */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-primary">Payment Information</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Payment Status</Label>
                  <Select 
                    value={localFilters.paymentStatus} 
                    onValueChange={(value: any) => {
                      updateLocalFilters('paymentStatus', value);
                      if (value === 'unpaid') {
                        updateLocalFilters('paymentMethod', []);
                      }
                    }}
                  >
                    <SelectTrigger className="mt-1">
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

                {shouldShowPaymentMethod && (
                  <div>
                    <Label className="text-sm font-medium">Payment Methods</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {paymentMethods.map((method) => (
                        <div key={method.name} className="flex items-center space-x-2">
                          <Checkbox
                            id={`method-${method.name}`}
                            checked={localFilters.paymentMethod.includes(method.name)}
                            onCheckedChange={() => handlePaymentMethodToggle(method.name)}
                          />
                          <Label 
                            htmlFor={`method-${method.name}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {method.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium">Payment Timing</Label>
                  <Select 
                    value={localFilters.paymentTiming} 
                    onValueChange={(value: any) => updateLocalFilters('paymentTiming', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Timings</SelectItem>
                      <SelectItem value="pay_now">Pay Now</SelectItem>
                      <SelectItem value="pay_later">Pay Later</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Customer & Amount Section */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-primary">Customer & Amount</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Customer Assignment</Label>
                  <Select 
                    value={localFilters.customerType} 
                    onValueChange={(value: any) => updateLocalFilters('customerType', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="assigned">With Customer</SelectItem>
                      <SelectItem value="unassigned">Without Customer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium">Amount Range</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={localFilters.amountRange.min || ''}
                      onChange={(e) => updateLocalFilters('amountRange', {
                        ...localFilters.amountRange,
                        min: e.target.value ? parseFloat(e.target.value) : null
                      })}
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={localFilters.amountRange.max || ''}
                      onChange={(e) => updateLocalFilters('amountRange', {
                        ...localFilters.amountRange,
                        max: e.target.value ? parseFloat(e.target.value) : null
                      })}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Adjustments</Label>
                  <Select 
                    value={localFilters.adjustmentFilter} 
                    onValueChange={(value: any) => updateLocalFilters('adjustmentFilter', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="with_adjustments">With Adjustments</SelectItem>
                      <SelectItem value="without_adjustments">Without Adjustments</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Date & Time Section */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-primary">Date & Time</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Order Date Range</Label>
                  <div className="flex gap-2 mt-1">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {localFilters.dateRange.from ? format(localFilters.dateRange.from, "PPP") : "From"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={localFilters.dateRange.from || undefined}
                          onSelect={(date) => updateLocalFilters('dateRange', {
                            ...localFilters.dateRange,
                            from: date || null
                          })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {localFilters.dateRange.to ? format(localFilters.dateRange.to, "PPP") : "To"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={localFilters.dateRange.to || undefined}
                          onSelect={(date) => updateLocalFilters('dateRange', {
                            ...localFilters.dateRange,
                            to: date || null
                          })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />
        
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleApplyFilters}>
            Apply Filters
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
