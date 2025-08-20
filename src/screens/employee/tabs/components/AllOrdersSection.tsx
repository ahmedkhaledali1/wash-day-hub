import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DetailedOrderView } from '../../components/DetailedOrderView';
import { CustomerProfile } from '../../components/CustomerProfile';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { StatusSelection } from '@/components/ui/status-selector';
import { MobileFriendlyPagination } from './MobileFriendlyPagination';
import { EnhancedAdvancedFilters } from './EnhancedAdvancedFiltersModal';
import { useAllOrders } from '../hooks/useAllOrders';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ActiveFilterTags } from './ActiveFilterTags';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { EnhancedSearchSection } from './EnhancedSearchSection';
import { AllOrdersFilterHeader } from './AllOrdersFilterHeader';
import { AllOrdersBasicFilters } from './AllOrdersBasicFilters';
import { AllOrdersDisplay } from './AllOrdersDisplay';
import { useOrderFiltering } from '../hooks/useOrderFiltering';

interface AllOrdersSectionProps {
  onReceivePayment?: (orderId: string, orderData: any) => void;
}

export const AllOrdersSection: React.FC<AllOrdersSectionProps> = ({
  onReceivePayment
}) => {
  const { orders, loading, updateOrderStatus, refetch } = useAllOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all_orders');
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
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50); // Increase default items per page to show more orders
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showCustomerProfile, setShowCustomerProfile] = useState(false);
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [showQRCodeModal, setShowQRCodeModal] = useState(false);
  const [qrCodeOrder, setQRCodeOrder] = useState<any>(null);

  // Get user's company ID
  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user');

      const { data, error } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data;
    }
  });

  // Use the custom hook for filtering
  const { filteredOrders, orderCounts, totalFilteredCount } = useOrderFiltering(
    orders,
    searchTerm,
    activeFilter,
    enhancedFilters
  );

  console.log('AllOrdersSection: Total orders fetched:', orders.length);
  console.log('AllOrdersSection: After filtering:', filteredOrders.length);
  console.log('AllOrdersSection: Orders 74+ in filtered results:', filteredOrders.filter(o => {
    const orderNum = parseInt(o.order_number?.split('-')[1] || '0');
    return orderNum >= 74;
  }).map(o => ({ order_number: o.order_number, status: o.status })));

  // Pagination logic
  const totalPages = Math.ceil(totalFilteredCount / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);

  console.log('AllOrdersSection: Pagination - Current page:', currentPage, 'Items per page:', itemsPerPage);
  console.log('AllOrdersSection: Paginated orders count:', paginatedOrders.length);
  console.log('AllOrdersSection: First few paginated order numbers:', paginatedOrders.slice(0, 5).map(o => o.order_number));

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, enhancedFilters, searchTerm]);

  const handleStatusUpdate = async (orderId: string, statusSelection: StatusSelection) => {
    await updateOrderStatus(orderId, statusSelection);
    // Trigger immediate refresh after status update
    setTimeout(() => {
      refetch();
    }, 100);
  };

  const handleOrderClick = (order: any) => {
    setSelectedOrder(order);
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

  const handleReceivePaymentClick = (orderId: string) => {
    console.log('AllOrdersSection: Receive payment for order:', orderId);
    const order = orders.find(o => o.id === orderId);
    if (order && onReceivePayment) {
      onReceivePayment(orderId, order);
    } else {
      console.error('Order not found for payment:', orderId);
    }
  };

  const handleShowQRCode = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setQRCodeOrder(order);
      setShowQRCodeModal(true);
    }
  };

  const handleOrderFromCustomerProfile = (order: any) => {
    setShowCustomerProfile(false);
    handleOrderClick(order);
  };

  const handleRemoveFilter = (filterType: string, value?: string) => {
    const newFilters = { ...enhancedFilters };
    
    switch (filterType) {
      case 'orderStatus':
        if (value) {
          newFilters.orderStatuses = newFilters.orderStatuses.filter(s => s !== value);
        }
        break;
      case 'subStatus':
        if (value) {
          newFilters.subStatuses = newFilters.subStatuses.filter(s => s !== value);
        }
        break;
      case 'paymentStatus':
        newFilters.paymentStatus = 'all';
        break;
      case 'paymentMethod':
        if (value) {
          newFilters.paymentMethod = newFilters.paymentMethod.filter(m => m !== value);
        }
        break;
      case 'paymentTiming':
        newFilters.paymentTiming = 'all';
        break;
      case 'customerType':
        newFilters.customerType = 'all';
        break;
      case 'amountRange':
        newFilters.amountRange = { min: null, max: null };
        break;
      case 'adjustmentFilter':
        newFilters.adjustmentFilter = 'all';
        break;
      case 'dateRange':
        newFilters.dateRange = { from: null, to: null };
        break;
      case 'readyDateFilter':
        newFilters.readyDateFilter = 'all';
        newFilters.readyDateRange = { from: null, to: null };
        break;
    }
    
    setEnhancedFilters(newFilters);
  };

  const handleClearAllFilters = () => {
    setEnhancedFilters({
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
  };

  const generateOrderLink = (qrToken: string) => {
    return `${window.location.origin}/customer?token=${qrToken}`;
  };

  const hasEnhancedFilters = () => {
    return enhancedFilters.orderStatuses.length > 0 ||
           enhancedFilters.subStatuses.length > 0 ||
           enhancedFilters.paymentStatus !== 'all' ||
           enhancedFilters.paymentMethod.length > 0 ||
           enhancedFilters.paymentTiming !== 'all' ||
           enhancedFilters.customerType !== 'all' ||
           enhancedFilters.amountRange.min !== null ||
           enhancedFilters.amountRange.max !== null ||
           enhancedFilters.adjustmentFilter !== 'all' ||
           enhancedFilters.dateRange.from !== null ||
           enhancedFilters.dateRange.to !== null ||
           enhancedFilters.readyDateFilter !== 'all';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <AllOrdersFilterHeader
            filters={enhancedFilters}
            onFiltersChange={setEnhancedFilters}
            companyId={userProfile?.company_id || ''}
            hasEnhancedFilters={hasEnhancedFilters()}
          />
        </CardHeader>
        <CardContent>
          <div className="animate-pulse bg-muted h-20 rounded"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <AllOrdersFilterHeader
            filters={enhancedFilters}
            onFiltersChange={setEnhancedFilters}
            companyId={userProfile?.company_id || ''}
            hasEnhancedFilters={hasEnhancedFilters()}
          />
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Search Bar */}
          <EnhancedSearchSection
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            orders={orders}
          />

          {/* Active Filter Tags - Horizontally Scrollable */}
          {hasEnhancedFilters() && (
            <ScrollArea className="w-full">
              <div className="flex gap-2 pb-2">
                <ActiveFilterTags
                  filters={enhancedFilters}
                  onRemoveFilter={handleRemoveFilter}
                  onClearAll={handleClearAllFilters}
                />
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}

          {/* Basic Filter Tabs */}
          <AllOrdersBasicFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            orderCounts={orderCounts}
          />

          {/* Orders Display */}
          <div className="space-y-6">
            <AllOrdersDisplay
              orders={paginatedOrders}
              searchTerm={searchTerm}
              onUpdateStatus={handleStatusUpdate}
              onOrderClick={handleOrderClick}
              onCustomerClick={handleCustomerClick}
              onAssignCustomer={handleAssignCustomer}
              onReceivePayment={handleReceivePaymentClick}
              onShowQRCode={handleShowQRCode}
              onDataRefresh={refetch}
            />
          </div>
        </CardContent>

        {/* Mobile-Friendly Pagination */}
        <MobileFriendlyPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalFilteredCount}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(newItemsPerPage) => {
            setItemsPerPage(newItemsPerPage);
            setCurrentPage(1);
          }}
        />
      </Card>

      {/* Order Details Modal */}
      <DetailedOrderView
        order={selectedOrder}
        open={showOrderDetails}
        onClose={() => setShowOrderDetails(false)}
        onCustomerClick={handleCustomerClick}
        onUpdateStatus={handleStatusUpdate}
        onAssignCustomer={handleAssignCustomer}
        onReceivePayment={handleReceivePaymentClick}
        onCustomerAssigned={handleCustomerAssigned}
        onDataRefresh={refetch}
      />

      <CustomerProfile
        customerId={selectedCustomerId}
        open={showCustomerProfile}
        onClose={() => setShowCustomerProfile(false)}
        onOrderClick={handleOrderFromCustomerProfile}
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
    </>
  );
};
