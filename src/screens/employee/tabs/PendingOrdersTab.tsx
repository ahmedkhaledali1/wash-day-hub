import React, { useState } from 'react';
import { StatusSelection } from '@/components/ui/status-selector';
import { EnhancedSearchSection } from './components/EnhancedSearchSection';
import { PendingOrdersDisplay } from './components/PendingOrdersDisplay';
import { DetailedOrderView } from '../components/DetailedOrderView';
import { CustomerProfile } from '../components/CustomerProfile';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { usePendingOrders } from './hooks/usePendingOrders';
import { useOrderFiltering } from './hooks/useOrderFiltering';
import { EnhancedAdvancedFilters } from './components/EnhancedAdvancedFiltersModal';
import { PendingOrdersFilterButton } from './components/PendingOrdersFilterButton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Calendar, Circle, CreditCard, X, RefreshCw } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

// Extended interface that matches what DetailedOrderView expects
interface ExtendedOrder {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  ready_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  amount_received: number | null;
  customer_id: string | null;
  notes: string | null;
  employee_notes: string | null;
  pictures_urls: string[] | null;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

export const PendingOrdersTab: React.FC = () => {
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;
  const { orders, loading, error, updateOrderStatus, refetch } = usePendingOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<ExtendedOrder | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showCustomerProfile, setShowCustomerProfile] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<any>(null);
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [showQRCodeModal, setShowQRCodeModal] = useState(false);
  const [qrCodeOrder, setQRCodeOrder] = useState<any>(null);

  // Quick filter states - default to show all dates
  const [dateRange, setDateRange] = useState<{
    from: Date;
    to: Date;
    label: string;
  }>({
    from: new Date(2020, 0, 1), // Far past date to show all orders
    to: new Date(2030, 11, 31), // Far future date to show all orders
    label: 'All Dates'
  });
  const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  const [subStatusFilters, setSubStatusFilters] = useState<string[]>([]);
  const [paymentFilters, setPaymentFilters] = useState<string[]>([]);

  // Enhanced filters state
  const [enhancedFilters, setEnhancedFilters] = useState<EnhancedAdvancedFilters>({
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
  });

  // Get user's company ID for filter modal
  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');
      
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      return profile;
    }
  });

  // Get order statuses for status filter
  const { data: orderStatuses = [] } = useQuery({
    queryKey: ['pendingOrderStatuses', userProfile?.company_id],
    queryFn: async () => {
      if (!userProfile?.company_id) return [];
      const { data, error } = await supabase
        .from('order_statuses')
        .select('name, slug')
        .eq('company_id', userProfile.company_id)
        .eq('is_visible', true)
        .not('slug', 'in', '(ready,customer_received,cancelled,canceled)')
        .not('name', 'in', '(Ready,Customer Received,Cancelled,Canceled)')
        .order('display_order');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!userProfile?.company_id
  });

  // Get order sub-statuses for "other" category
  const { data: orderSubStatuses = [] } = useQuery({
    queryKey: ['orderSubStatuses', userProfile?.company_id],
    queryFn: async () => {
      if (!userProfile?.company_id) return [];
      const { data, error } = await supabase
        .from('order_sub_statuses')
        .select('name, slug, category')
        .eq('company_id', userProfile.company_id)
        .eq('is_visible', true)
        .order('category', { ascending: true })
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!userProfile?.company_id
  });

  // Date preset ranges - exact same as home page
  const presetRanges = [
    {
      label: 'Today',
      from: startOfDay(new Date()),
      to: endOfDay(new Date())
    },
    {
      label: 'Yesterday',
      from: startOfDay(new Date(Date.now() - 24 * 60 * 60 * 1000)),
      to: endOfDay(new Date(Date.now() - 24 * 60 * 60 * 1000))
    },
    {
      label: 'This Week',
      from: startOfWeek(new Date()),
      to: endOfWeek(new Date())
    },
    {
      label: 'This Month',
      from: startOfMonth(new Date()),
      to: endOfMonth(new Date())
    }
  ];

  const handlePresetSelect = (preset: { label: string; from: Date; to: Date }) => {
    setDateRange(preset);
    setIsDatePopoverOpen(false);
  };

  const handleCustomDateSelect = (field: 'from' | 'to', date: Date | undefined) => {
    if (!date) return;
    
    const newRange = {
      ...dateRange,
      [field]: field === 'from' ? startOfDay(date) : endOfDay(date),
      label: 'Custom Range'
    };
    setDateRange(newRange);
  };

  // Apply quick filters to orders
  const quickFilteredOrders = orders.filter(order => {
    // Date range filter - only apply if not showing all dates
    if (dateRange.label !== 'All Dates') {
      const orderDate = new Date(order.created_at);
      if (orderDate < dateRange.from || orderDate > dateRange.to) return false;
    }

    // Status filter (multiple selection)
    if (statusFilters.length > 0) {
      const hasMainStatus = statusFilters.some(filter => filter !== 'other' && order.status === filter);
      const hasOtherStatus = statusFilters.includes('other') && subStatusFilters.length > 0 && subStatusFilters.includes(order.status);
      
      if (!hasMainStatus && !hasOtherStatus) return false;
    }

    // Payment filter (multiple selection)
    if (paymentFilters.length > 0) {
      const amountReceived = order.amount_received || 0;
      const totalAmount = order.total_amount || 0;
      
      const isPaid = amountReceived >= totalAmount && totalAmount > 0;
      const isUnpaid = amountReceived === 0;
      const isPartial = amountReceived > 0 && amountReceived < totalAmount;
      
      const matchesPaymentFilter = paymentFilters.some(filter => {
        if (filter === 'paid') return isPaid;
        if (filter === 'unpaid') return isUnpaid;
        if (filter === 'partial') return isPartial;
        return false;
      });
      
      if (!matchesPaymentFilter) return false;
    }

    return true;
  });

  // Use the filtering hook with enhanced filters on quick-filtered orders
  const { filteredOrders } = useOrderFiltering(
    quickFilteredOrders,
    searchTerm,
    'all_orders',
    enhancedFilters
  );

  // Calculate pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const startIndex = (currentPage - 1) * ordersPerPage;
  const endIndex = startIndex + ordersPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilters, paymentFilters, dateRange, enhancedFilters]);

  const handleStatusUpdate = async (orderId: string, statusSelection: StatusSelection) => {
    await updateOrderStatus(orderId, statusSelection);
  };

  const handleOrderClick = (order: any) => {
    const extendedOrder: ExtendedOrder = {
      id: order.id,
      order_number: order.order_number,
      items: order.items || [],
      total_amount: order.total_amount || 0,
      status: order.status || 'pending',
      created_at: order.created_at,
      pickup_date: order.pickup_date,
      delivery_date: order.delivery_date,
      ready_date: order.ready_date,
      payment_method: order.payment_method,
      payment_timing: order.payment_timing,
      amount_received: order.amount_received,
      customer_id: order.customer_id || null,
      notes: order.notes,
      employee_notes: order.employee_notes,
      pictures_urls: order.pictures_urls,
      customer: order.customer
    };
    
    setSelectedOrder(extendedOrder);
    setShowOrderDetails(true);
  };

  const handleCustomerClick = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setShowCustomerProfile(true);
  };

  const handleAssignCustomer = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setAssigningOrderId(orderId);
      setShowCustomerAssignment(true);
    }
  };

  const handleCustomerAssigned = () => {
    refetch();
  };

  const handleShowQRCode = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setQRCodeOrder(order);
      setShowQRCodeModal(true);
    }
  };

  const generateOrderLink = (qrToken: string) => {
    return `${window.location.origin}/customer?token=${qrToken}`;
  };

  const handleReceivePayment = (orderId: string) => {
    console.log('Receive payment for order:', orderId);
    const order = orders.find(o => o.id === orderId);
    if (order) {
      const paymentOrderData = {
        id: order.id,
        order_number: order.order_number,
        total_amount: order.total_amount || 0,
        amount_received: order.amount_received || 0
      };
      console.log('Setting payment order data:', paymentOrderData);
      setPaymentOrder(paymentOrderData);
      setShowPaymentModal(true);
    } else {
      console.error('Order not found for payment:', orderId);
    }
  };

  const handlePaymentSuccess = () => {
    console.log('Payment successful, refetching orders');
    refetch();
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const handleClosePaymentModal = () => {
    console.log('Closing payment modal');
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const handleOrderFromCustomerProfile = (order: any) => {
    setShowCustomerProfile(false);
    handleOrderClick(order);
  };

  const handlePaymentToggle = (payment: string) => {
    setPaymentFilters(prev => {
      if (prev.includes(payment)) {
        return prev.filter(p => p !== payment);
      } else {
        return [...prev, payment];
      }
    });
  };

  const getPaymentDisplay = () => {
    if (paymentFilters.length === 0) return 'Payment';
    if (paymentFilters.length === 1) {
      const payment = paymentFilters[0];
      return payment === 'paid' ? 'Paid' :
             payment === 'unpaid' ? 'Unpaid' : 'Partial';
    }
    return `Payment (${paymentFilters.length})`;
  };

  const clearDateFilter = () => {
    setDateRange({
      from: new Date(2020, 0, 1),
      to: new Date(2030, 11, 31),
      label: 'All Dates'
    });
  };
  const clearStatusFilter = () => {
    setStatusFilters([]);
    setSubStatusFilters([]);
  };
  const clearPaymentFilter = () => setPaymentFilters([]);

  const hasActiveFilters = dateRange.label !== 'All Dates' || statusFilters.length > 0 || paymentFilters.length > 0;

  const handleStatusToggle = (status: string) => {
    setStatusFilters(prev => {
      if (prev.includes(status)) {
        const newFilters = prev.filter(s => s !== status);
        // If removing "other", also clear sub-status filters
        if (status === 'other') {
          setSubStatusFilters([]);
        }
        return newFilters;
      } else {
        return [...prev, status];
      }
    });
  };

  const handleSubStatusToggle = (subStatus: string) => {
    setSubStatusFilters(prev => {
      if (prev.includes(subStatus)) {
        return prev.filter(s => s !== subStatus);
      } else {
        return [...prev, subStatus];
      }
    });
  };

  const getDateRangeDisplay = () => {
    if (dateRange.label === 'All Dates') return 'All Dates';
    return dateRange.label === 'Custom Range' 
      ? `${format(dateRange.from, 'MMM dd')} - ${format(dateRange.to, 'MMM dd')}`
      : dateRange.label;
  };

  const getStatusDisplay = () => {
    if (statusFilters.length === 0) return 'Status';
    if (statusFilters.length === 1) {
      const status = statusFilters[0];
      if (status === 'other') {
        return subStatusFilters.length > 0 ? `Other (${subStatusFilters.length})` : 'Other';
      }
      return orderStatuses.find(s => s.slug === status)?.name || status;
    }
    return `Status (${statusFilters.length})`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h1 className="text-lg font-semibold">Pending Orders</h1>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            console.log('Manual refresh triggered');
            refetch();
          }}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      <div className="p-4 space-y-6 max-w-full">
        {/* Error State */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="text-destructive font-medium">Error loading orders</div>
            <div className="text-sm text-destructive/80 mt-1">{error}</div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refetch}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}
        {/* Search Section */}
        <EnhancedSearchSection 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          orders={orders}
        />

        {/* Filters Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
            {/* Advanced Filter Button - Hidden for now */}
            {/* {userProfile?.company_id && (
              <PendingOrdersFilterButton
                filters={enhancedFilters}
                onFiltersChange={setEnhancedFilters}
                companyId={userProfile.company_id}
              />
            )} */}

            {/* Date Range Filter - exact same as home page */}
            <Popover open={isDatePopoverOpen} onOpenChange={setIsDatePopoverOpen}>
              <PopoverTrigger asChild>
                <Button 
                  variant={dateRange.label !== 'All Dates' ? "default" : "outline"} 
                  size="sm" 
                  className="h-10 px-3 gap-2 flex-shrink-0"
                >
                  <Calendar className="h-4 w-4" />
                  <span>{getDateRangeDisplay()}</span>
                  {dateRange.label !== 'All Dates' && (
                    <X 
                      className="h-3 w-3 ml-1 hover:bg-destructive/20 rounded-full p-0.5" 
                      onClick={(e) => {
                        e.stopPropagation();
                        clearDateFilter();
                      }}
                    />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="start">
                <div className="p-4 space-y-4">
                  {/* Preset Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={dateRange.label === 'All Dates' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handlePresetSelect({
                        label: 'All Dates',
                        from: new Date(2020, 0, 1),
                        to: new Date(2030, 11, 31)
                      })}
                      className="justify-start"
                    >
                      All Dates
                    </Button>
                    {presetRanges.map((preset) => (
                      <Button
                        key={preset.label}
                        variant={dateRange.label === preset.label ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handlePresetSelect(preset)}
                        className="justify-start"
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                  
                  {/* Custom Date Range */}
                  <div className="space-y-3">
                    <div className="text-sm font-medium">Custom Range</div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground">From</label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="w-full justify-start">
                              {format(dateRange.from, 'MMM dd, yyyy')}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <CalendarComponent
                              mode="single"
                              selected={dateRange.from}
                              onSelect={(date) => handleCustomDateSelect('from', date)}
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground">To</label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="w-full justify-start">
                              {format(dateRange.to, 'MMM dd, yyyy')}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <CalendarComponent
                              mode="single"
                              selected={dateRange.to}
                              onSelect={(date) => handleCustomDateSelect('to', date)}
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => setIsDatePopoverOpen(false)}
                    className="w-full"
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {/* Status Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={statusFilters.length > 0 ? "default" : "outline"} 
                  size="sm" 
                  className="h-10 px-3 gap-2 flex-shrink-0"
                >
                  <Circle className="h-4 w-4" />
                  <span>{getStatusDisplay()}</span>
                  {statusFilters.length > 0 && (
                    <X 
                      className="h-3 w-3 ml-1 hover:bg-destructive/20 rounded-full p-0.5" 
                      onClick={(e) => {
                        e.stopPropagation();
                        clearStatusFilter();
                      }}
                    />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4" align="start">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Order Status</h4>
                    <div className="space-y-2">
                      {orderStatuses.map((status) => (
                        <div key={status.slug} className="flex items-center space-x-2">
                          <Checkbox
                            id={`quick-status-${status.slug}`}
                            checked={statusFilters.includes(status.slug)}
                            onCheckedChange={() => handleStatusToggle(status.slug)}
                          />
                          <Label htmlFor={`quick-status-${status.slug}`} className="text-sm">
                            {status.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sub-statuses for "other" */}
                  {statusFilters.includes('other') && orderSubStatuses.length > 0 && (
                    <div className="space-y-2 border-t pt-3">
                      <h4 className="font-medium text-sm">Other Status Options</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {orderSubStatuses.map((subStatus) => (
                          <div key={subStatus.slug} className="flex items-center space-x-2">
                            <Checkbox
                              id={`quick-substatus-${subStatus.slug}`}
                              checked={subStatusFilters.includes(subStatus.slug)}
                              onCheckedChange={() => handleSubStatusToggle(subStatus.slug)}
                            />
                            <Label htmlFor={`quick-substatus-${subStatus.slug}`} className="text-sm">
                              {subStatus.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>

            {/* Payment Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={paymentFilters.length > 0 ? "default" : "outline"} 
                  size="sm" 
                  className="h-10 px-3 gap-2 flex-shrink-0"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>{getPaymentDisplay()}</span>
                  {paymentFilters.length > 0 && (
                    <X 
                      className="h-3 w-3 ml-1 hover:bg-destructive/20 rounded-full p-0.5" 
                      onClick={(e) => {
                        e.stopPropagation();
                        clearPaymentFilter();
                      }}
                    />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-60 p-4" align="start">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm">Payment Status</h4>
                  <div className="space-y-2">
                    {[
                      { value: 'paid', label: 'Paid' },
                      { value: 'unpaid', label: 'Unpaid' },
                      { value: 'partial', label: 'Partial Payment' }
                    ].map((payment) => (
                      <div key={payment.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`payment-${payment.value}`}
                          checked={paymentFilters.includes(payment.value)}
                          onCheckedChange={() => handlePaymentToggle(payment.value)}
                        />
                        <Label htmlFor={`payment-${payment.value}`} className="text-sm">
                          {payment.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Active Filter Tags */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {(dateRange.from || dateRange.to) && (
                <Badge variant="secondary" className="gap-1">
                  {getDateRangeDisplay()}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:bg-destructive/20 rounded-full" 
                    onClick={clearDateFilter}
                  />
                </Badge>
              )}
              {statusFilters.length > 0 && (
                <Badge variant="secondary" className="gap-1">
                  {getStatusDisplay()}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:bg-destructive/20 rounded-full" 
                    onClick={clearStatusFilter}
                  />
                </Badge>
              )}
              {paymentFilters.length > 0 && (
                <Badge variant="secondary" className="gap-1">
                  {getPaymentDisplay()}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:bg-destructive/20 rounded-full" 
                    onClick={clearPaymentFilter}
                  />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Orders Display with Pagination */}
          <PendingOrdersDisplay
            orders={paginatedOrders}
            onUpdateStatus={handleStatusUpdate}
            onOrderClick={handleOrderClick}
            onCustomerClick={handleCustomerClick}
            onAssignCustomer={handleAssignCustomer}
            onReceivePayment={handleReceivePayment}
            onShowQRCode={handleShowQRCode}
            currentPage={currentPage}
            totalPages={totalPages}
            totalOrders={filteredOrders.length}
            ordersPerPage={ordersPerPage}
            onPageChange={setCurrentPage}
          />
      </div>

      {/* Order Details Modal */}
      <DetailedOrderView
        order={selectedOrder}
        open={showOrderDetails}
        onClose={() => setShowOrderDetails(false)}
        onCustomerClick={handleCustomerClick}
      />

      {/* Customer Profile Modal */}
      <CustomerProfile
        customerId={selectedCustomerId}
        open={showCustomerProfile}
        onClose={() => setShowCustomerProfile(false)}
        onOrderClick={handleOrderFromCustomerProfile}
      />

      {/* Payment Reception Modal */}
      <PaymentReceptionModal
        open={showPaymentModal}
        onClose={handleClosePaymentModal}
        order={paymentOrder}
        onPaymentSuccess={handlePaymentSuccess}
      />

      <CustomerAssignmentModal
        open={showCustomerAssignment}
        onClose={() => setShowCustomerAssignment(false)}
        orderId={assigningOrderId || ''}
        orderNumber={assigningOrderId ? orders.find(o => o.id === assigningOrderId)?.order_number || '' : ''}
        onCustomerAssigned={handleCustomerAssigned}
        onCreateNewCustomer={() => {
          // Handle create new customer - for now just close the modal
          setShowCustomerAssignment(false);
        }}
      />

      <QRCodeModal
        open={showQRCodeModal}
        onClose={() => setShowQRCodeModal(false)}
        orderNumber={qrCodeOrder?.order_number || ''}
        qrCodeUrl={qrCodeOrder ? generateOrderLink(qrCodeOrder.qr_code_token) : ''}
      />
    </div>
  );
};
