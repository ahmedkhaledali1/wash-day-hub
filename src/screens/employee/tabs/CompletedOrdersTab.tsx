import React, { useState } from 'react';
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious,
  PaginationEllipsis
} from '@/components/ui/pagination';
import { DetailedOrderView } from '../components/DetailedOrderView';
import { CustomerProfile } from '../components/CustomerProfile';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';
import { EnhancedSearchSection } from './components/EnhancedSearchSection';
import { CompletedOrdersAdvancedFilters } from './components/CompletedOrdersAdvancedFilters';
import { EnhancedAdvancedFilters } from './components/EnhancedAdvancedFiltersModal';
import { useOrderFiltering } from './hooks/useOrderFiltering';
import { ActiveFilterTags } from './components/ActiveFilterTags';
import { UniversalOrderCard } from '@/components/ui/universal-order-card';
import { useCompletedOrders } from './hooks/useCompletedOrders';
import { useAuth } from '@/components/auth/AuthProvider';
import { StatusSelection } from '@/components/ui/status-selector';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

export const CompletedOrdersTab: React.FC = () => {
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;
  const { profile } = useAuth();
  const { 
    readyOrders: rawReadyOrders, 
    completedOrders: rawCompletedOrders,
    cancelledOrders: rawCancelledOrders, 
    loading, 
    searchTerm, 
    setSearchTerm,
    refetch 
  } = useCompletedOrders();

  const [selectedOrder, setSelectedOrder] = useState<ExtendedOrder | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showCustomerProfile, setShowCustomerProfile] = useState(false);
  const [showCustomerAssignment, setShowCustomerAssignment] = useState(false);
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [showQRCodeModal, setShowQRCodeModal] = useState(false);
  const [qrCodeOrder, setQRCodeOrder] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<any>(null);
  
  // Active tab state - "ready", "completed", or "cancelled"
  const [activeTab, setActiveTab] = useState<'ready' | 'completed' | 'cancelled'>('ready');

  // Filter states
  const [filters, setFilters] = useState<EnhancedAdvancedFilters>({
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

  // Combine all orders for global search
  const allOrders = [...rawReadyOrders, ...rawCompletedOrders, ...rawCancelledOrders];

  // Apply enhanced filtering to both sections
  const { filteredOrders: filteredReady } = useOrderFiltering(
    rawReadyOrders,
    searchTerm,
    'all_orders',
    filters
  );

  const { filteredOrders: filteredCompleted } = useOrderFiltering(
    rawCompletedOrders,
    searchTerm,
    'all_orders',
    filters
  );

  const { filteredOrders: filteredCancelled } = useOrderFiltering(
    rawCancelledOrders,
    searchTerm,
    'all_orders',
    filters
  );

  // Get current orders based on active tab
  const currentOrders = activeTab === 'ready' ? filteredReady : 
                       activeTab === 'completed' ? filteredCompleted : filteredCancelled;
  const currentTitle = activeTab === 'ready' ? 'Ready for Pick Up' : 
                      activeTab === 'completed' ? 'Completed Orders' : 'Cancelled Orders';

  // Calculate pagination
  const totalPages = Math.ceil(currentOrders.length / ordersPerPage);
  const startIndex = (currentPage - 1) * ordersPerPage;
  const endIndex = startIndex + ordersPerPage;
  const paginatedOrders = currentOrders.slice(startIndex, endIndex);

  // Reset to page 1 when filters or tab changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, activeTab]);

  // Function to determine which tab an order belongs to
  const getOrderTab = (order: any): 'ready' | 'completed' | 'cancelled' => {
    const status = order.status.toLowerCase();
    
    if (status === 'ready' || status === 'Ready') return 'ready';
    if (['cancelled', 'canceled', 'Cancelled', 'Canceled'].includes(status)) return 'cancelled';
    return 'completed'; // Default to completed for other statuses
  };

  // Handle search with global navigation
  const handleGlobalSearchChange = (value: string) => {
    setSearchTerm(value);
    
    // If there's a search term, check if we need to switch tabs
    if (value && allOrders.length > 0) {
      const searchLower = value.toLowerCase();
      
      // Find the first matching order across all tabs
      const matchingOrder = allOrders.find(order => {
        const customerName = order.customer 
          ? `${order.customer.first_name} ${order.customer.last_name}`.toLowerCase()
          : '';
        const orderNumber = order.order_number.toLowerCase();
        const itemsText = order.items?.map((item: any) => `${item.quantity}x ${item.name}`).join(', ').toLowerCase() || '';
        const phoneNumber = order.customer?.phone_number?.toLowerCase() || '';
        
        return customerName.includes(searchLower) || 
               orderNumber.includes(searchLower) || 
               itemsText.includes(searchLower) ||
               phoneNumber.includes(searchLower);
      });

      // If we found a matching order and it's not in the current tab, switch tabs
      if (matchingOrder) {
        const orderTab = getOrderTab(matchingOrder);
        if (orderTab !== activeTab) {
          setActiveTab(orderTab);
        }
      }
    }
  };

  const generatePageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  const handleOrderClick = (order: any) => {
    const extendedOrder: ExtendedOrder = {
      id: order.id,
      order_number: order.order_number,
      items: order.items || [],
      total_amount: order.total_amount || 0,
      status: order.status || 'completed',
      created_at: order.created_at,
      pickup_date: order.pickup_date || null,
      delivery_date: order.delivery_date || null,
      ready_date: order.ready_date || null,
      payment_method: order.payment_method || null,
      payment_timing: order.payment_timing || null,
      amount_received: order.amount_received || null,
      customer_id: order.customer_id || null,
      notes: order.notes || null,
      employee_notes: order.employee_notes || null,
      pictures_urls: order.pictures_urls || null,
      customer: order.customer || null
    };
    
    setSelectedOrder(extendedOrder);
    setShowOrderDetails(true);
  };

  const handleCustomerClick = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setShowCustomerProfile(true);
  };

  const handleAssignCustomer = (orderId: string) => {
    const order = [...rawReadyOrders, ...rawCompletedOrders, ...rawCancelledOrders].find(o => o.id === orderId);
    if (order) {
      setAssigningOrderId(orderId);
      setShowCustomerAssignment(true);
    }
  };

  const handleCustomerAssigned = () => {
    refetch();
  };

  const handleReceivePayment = (orderId: string) => {
    const order = [...rawReadyOrders, ...rawCompletedOrders, ...rawCancelledOrders].find(o => o.id === orderId);
    if (order) {
      const paymentOrderData = {
        id: order.id,
        order_number: order.order_number,
        total_amount: order.total_amount || 0,
        amount_received: order.amount_received || 0
      };
      setPaymentOrder(paymentOrderData);
      setShowPaymentModal(true);
    }
  };

  const handlePaymentSuccess = () => {
    refetch();
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const handleShowQRCode = (orderId: string) => {
    const order = [...rawReadyOrders, ...rawCompletedOrders, ...rawCancelledOrders].find(o => o.id === orderId);
    if (order) {
      setQRCodeOrder(order);
      setShowQRCodeModal(true);
    }
  };

  const generateOrderLink = (qrToken: string) => {
    return `${window.location.origin}/customer?token=${qrToken}`;
  };

  const handleOrderFromCustomerProfile = (order: any) => {
    setShowCustomerProfile(false);
    handleOrderClick(order);
  };

  const handleUpdateStatus = async (orderId: string, statusSelection: StatusSelection) => {
    try {
      const dbStatus = statusSelection.primaryStatus === 'Other' 
        ? statusSelection.subStatus?.toLowerCase().replace(' ', '_')
        : statusSelection.primaryStatus.toLowerCase().replace(' ', '_');

      const { error } = await supabase
        .from('orders')
        .update({ status: dbStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order status updated successfully",
      });

      refetch();
    } catch (error: any) {
      console.error('Error updating order:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFilter = (filterType: string, value?: string) => {
    // Implementation for removing specific filters
    console.log('Remove filter:', filterType, value);
  };

  const handleClearAllFilters = () => {
    setFilters({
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-lg font-semibold">Completed Orders</h1>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-background overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
        <h1 className="text-lg font-semibold">Completed Orders</h1>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6 w-full">
        {/* Global Search Bar */}
        <EnhancedSearchSection
          searchTerm={searchTerm}
          onSearchChange={handleGlobalSearchChange}
          orders={allOrders}
          placeholder="Search across all orders..."
        />

        {/* Filter Section with Toggle Buttons - Horizontally Scrollable */}
        <div className="overflow-x-auto pb-2">
          <div className="flex items-center gap-4 min-w-max">
            {/* Filter Icon */}
            <div className="flex-shrink-0">
              <CompletedOrdersAdvancedFilters
                filters={filters}
                onFiltersChange={setFilters}
                companyId={profile?.company_id || ''}
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Filter className="h-4 w-4" />
                </Button>
              </CompletedOrdersAdvancedFilters>
            </div>

            {/* Toggle Buttons */}
            <div className="flex bg-muted rounded-lg p-1 flex-shrink-0">
              <Button
                variant={activeTab === 'ready' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('ready')}
                className={`${
                  activeTab === 'ready' 
                    ? 'bg-background text-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Ready for Pickup ({filteredReady.length})
              </Button>
              <Button
                variant={activeTab === 'completed' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('completed')}
                className={`${
                  activeTab === 'completed' 
                    ? 'bg-background text-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Completed ({filteredCompleted.length})
              </Button>
              <Button
                variant={activeTab === 'cancelled' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('cancelled')}
                className={`${
                  activeTab === 'cancelled' 
                    ? 'bg-background text-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Cancelled ({filteredCancelled.length})
              </Button>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        <ActiveFilterTags
          filters={filters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
        />

        {/* Current Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">{currentTitle}</h2>
          
          <div className="space-y-3">
            {paginatedOrders.length > 0 ? (
              paginatedOrders.map((order) => (
                <UniversalOrderCard
                  key={order.id}
                  order={order}
                  onUpdateStatus={handleUpdateStatus}
                  onOrderClick={handleOrderClick}
                  onCustomerClick={handleCustomerClick}
                  onAssignCustomer={handleAssignCustomer}
                  onReceivePayment={handleReceivePayment}
                  onShowQRCode={handleShowQRCode}
                  showActions={true}
                />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No {activeTab === 'ready' ? 'orders ready for pickup' : 
                      activeTab === 'completed' ? 'completed orders' : 'cancelled orders'}</p>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                
                {generatePageNumbers().map((page, index) => (
                  <PaginationItem key={index}>
                    {page === 'ellipsis' ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        onClick={() => setCurrentPage(page as number)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                
                <PaginationItem>
                  <PaginationNext
                    onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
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

      <CustomerAssignmentModal
        open={showCustomerAssignment}
        onClose={() => setShowCustomerAssignment(false)}
        orderId={assigningOrderId || ''}
        orderNumber={assigningOrderId ? [...rawReadyOrders, ...rawCompletedOrders, ...rawCancelledOrders].find(o => o.id === assigningOrderId)?.order_number || '' : ''}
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

      <PaymentReceptionModal
        open={showPaymentModal}
        onClose={handleClosePaymentModal}
        order={paymentOrder}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
