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

export interface EnhancedAdvancedFilters {
  // Order Status
  orderStatuses: string[];
  subStatuses: string[];
  
  // Payment Information
  paymentStatus: 'all' | 'paid' | 'unpaid' | 'partial';
  paymentMethod: string[];
  paymentTiming: 'all' | 'pay_now' | 'pay_later';
  
  // Customer & Amount
  customerType: 'all' | 'assigned' | 'unassigned';
  amountRange: {
    min: number | null;
    max: number | null;
  };
  adjustmentFilter: 'all' | 'with_adjustments' | 'without_adjustments';
  
  // Date & Time
  dateRange: {
    from: Date | null;
    to: Date | null;
  };
  readyDateFilter: 'all' | 'overdue' | 'due_today' | 'due_this_week' | 'custom';
  readyDateRange: {
    from: Date | null;
    to: Date | null;
  };
}

interface EnhancedAdvancedFiltersModalProps {
  filters: EnhancedAdvancedFilters;
  onFiltersChange: (filters: EnhancedAdvancedFilters) => void;
  companyId: string;
  children: React.ReactNode;
}

export const EnhancedAdvancedFiltersModal: React.FC<EnhancedAdvancedFiltersModalProps> = ({
  filters,
  onFiltersChange,
  companyId,
  children
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<EnhancedAdvancedFilters>(filters);
  const [isOtherSectionOpen, setIsOtherSectionOpen] = useState(false);

  // Fetch order statuses
  const { data: orderStatuses = [] } = useQuery({
    queryKey: ['orderStatuses', companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('order_statuses')
        .select('name, slug')
        .eq('company_id', companyId)
        .eq('is_visible', true)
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
      
      // If "other" is unchecked, clear all sub-statuses and close the section
      if (status === 'other') {
        updateLocalFilters('subStatuses', []);
        setIsOtherSectionOpen(false);
      }
    } else {
      const newStatuses = [...currentStatuses, status];
      updateLocalFilters('orderStatuses', newStatuses);
      
      // If "other" is checked, open the sub-statuses section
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
      // Set the other section open state based on whether "other" is selected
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
              Advanced Filters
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
          </div>

          {/* Right Column */}
          <div className="space-y-6">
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
                      // Clear payment methods if switching to unpaid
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
                      <SelectItem value="all">All Timing</SelectItem>
                      <SelectItem value="pay_now">Pay Now</SelectItem>
                      <SelectItem value="pay_later">Pay Later</SelectItem>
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
                        <Button variant="outline" size="sm" className="justify-start">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          {localFilters.dateRange.from ? format(localFilters.dateRange.from, 'MMM dd') : 'From'}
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
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                    
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="justify-start">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          {localFilters.dateRange.to ? format(localFilters.dateRange.to, 'MMM dd') : 'To'}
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
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Ready Date Filter</Label>
                  <Select 
                    value={localFilters.readyDateFilter} 
                    onValueChange={(value: any) => updateLocalFilters('readyDateFilter', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="due_today">Due Today</SelectItem>
                      <SelectItem value="due_this_week">Due This Week</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {localFilters.readyDateFilter === 'custom' && (
                  <div>
                    <Label className="text-sm font-medium">Ready Date Range</Label>
                    <div className="flex gap-2 mt-1">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="justify-start">
                            <CalendarIcon className="h-4 w-4 mr-2" />
                            {localFilters.readyDateRange.from ? format(localFilters.readyDateRange.from, 'MMM dd') : 'From'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={localFilters.readyDateRange.from || undefined}
                            onSelect={(date) => updateLocalFilters('readyDateRange', {
                              ...localFilters.readyDateRange,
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
                            {localFilters.readyDateRange.to ? format(localFilters.readyDateRange.to, 'MMM dd') : 'To'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={localFilters.readyDateRange.to || undefined}
                            onSelect={(date) => updateLocalFilters('readyDateRange', {
                              ...localFilters.readyDateRange,
                              to: date || null
                            })}
                            initialFocus
                            className="pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleApplyFilters}>
            Apply Filters
            {hasFilters() && (
              <Badge variant="secondary" className="ml-2">
                Active
              </Badge>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
