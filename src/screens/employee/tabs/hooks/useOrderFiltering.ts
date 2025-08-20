
import { useMemo } from 'react';
import { EnhancedAdvancedFilters } from '../components/EnhancedAdvancedFiltersModal';

export const useOrderFiltering = (
  orders: any[],
  searchTerm: string,
  activeFilter: string,
  enhancedFilters: EnhancedAdvancedFilters
) => {
  // Helper function to determine if an order is late
  const isOrderLate = (order: any) => {
    if (!order.ready_date) return false;
    const readyDate = new Date(order.ready_date);
    const now = new Date();
    
    // Compare dates only (ignore time) - order is late if ready date is before today
    const readyDateOnly = new Date(readyDate.getFullYear(), readyDate.getMonth(), readyDate.getDate());
    const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const status = order.status?.trim() || '';
    
    // Only pending or in_progress orders can be late
    // Order is late only if ready date is before today (not same day)
    return readyDateOnly < todayOnly && (status === 'Pending' || status === 'In Progress');
  };

  // Helper function to categorize orders with standardized status matching
  const categorizeOrder = (order: any): 'late' | 'pending' | 'in_progress' | 'ready' | 'completed' | 'others' | 'excluded' => {
    const status = order.status?.trim() || '';
    
    // Match exact standardized statuses from database first
    if (status === 'Pending') {
      // Check if pending order is late
      return isOrderLate(order) ? 'late' : 'pending';
    }
    if (status === 'In Progress') {
      // Check if in progress order is late
      return isOrderLate(order) ? 'late' : 'in_progress';
    }
    if (status === 'Ready') return 'ready';
    if (status === 'Customer Received') return 'completed';
    if (status === 'Cancelled' || status === 'Other') return 'others';
    
    // Unknown statuses are excluded from all tabs
    return 'excluded';
  };

  // Helper function to check payment status
  const getPaymentStatus = (order: any) => {
    const total = order.total_amount || 0;
    const received = order.amount_received || 0;
    
    if (received === 0) return 'unpaid';
    if (received >= total) return 'paid';
    return 'partial';
  };

  // Helper function to apply enhanced filters
  const applyEnhancedFilters = (order: any) => {
    if (enhancedFilters.orderStatuses.length > 0) {
      const orderStatus = order.status || '';
      const hasMatchingStatus = enhancedFilters.orderStatuses.some(status => 
        status === orderStatus
      );
      if (!hasMatchingStatus) return false;
    }

    if (enhancedFilters.subStatuses.length > 0) {
      if (!order.sub_status || !enhancedFilters.subStatuses.includes(order.sub_status)) return false;
    }

    if (enhancedFilters.paymentStatus !== 'all') {
      const paymentStatus = getPaymentStatus(order);
      if (paymentStatus !== enhancedFilters.paymentStatus) return false;
    }

    if (enhancedFilters.paymentMethod.length > 0) {
      if (!order.payment_method || !enhancedFilters.paymentMethod.includes(order.payment_method)) return false;
    }

    if (enhancedFilters.paymentTiming !== 'all') {
      if (order.payment_timing !== enhancedFilters.paymentTiming) return false;
    }

    if (enhancedFilters.customerType !== 'all') {
      const hasCustomer = order.customer_id !== null;
      if (enhancedFilters.customerType === 'assigned' && !hasCustomer) return false;
      if (enhancedFilters.customerType === 'unassigned' && hasCustomer) return false;
    }

    if (enhancedFilters.amountRange.min !== null || enhancedFilters.amountRange.max !== null) {
      const amount = order.total_amount || 0;
      if (enhancedFilters.amountRange.min !== null && amount < enhancedFilters.amountRange.min) return false;
      if (enhancedFilters.amountRange.max !== null && amount > enhancedFilters.amountRange.max) return false;
    }

    if (enhancedFilters.adjustmentFilter !== 'all') {
      const hasAdjustment = order.adjustment_amount && order.adjustment_amount !== 0;
      if (enhancedFilters.adjustmentFilter === 'with_adjustments' && !hasAdjustment) return false;
      if (enhancedFilters.adjustmentFilter === 'without_adjustments' && hasAdjustment) return false;
    }

    if (enhancedFilters.dateRange.from !== null || enhancedFilters.dateRange.to !== null) {
      const orderDate = new Date(order.created_at);
      if (enhancedFilters.dateRange.from !== null && orderDate < enhancedFilters.dateRange.from) return false;
      if (enhancedFilters.dateRange.to !== null && orderDate > enhancedFilters.dateRange.to) return false;
    }

    if (enhancedFilters.readyDateFilter !== 'all' && order.ready_date) {
      const readyDate = new Date(order.ready_date);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      switch (enhancedFilters.readyDateFilter) {
        case 'overdue':
          if (readyDate >= now) return false;
          break;
        case 'due_today':
          if (readyDate < today || readyDate >= new Date(today.getTime() + 24 * 60 * 60 * 1000)) return false;
          break;
        case 'due_this_week':
          if (readyDate < weekStart || readyDate > weekEnd) return false;
          break;
        case 'custom':
          if (enhancedFilters.readyDateRange.from && readyDate < enhancedFilters.readyDateRange.from) return false;
          if (enhancedFilters.readyDateRange.to && readyDate > enhancedFilters.readyDateRange.to) return false;
          break;
      }
    }

    return true;
  };

  return useMemo(() => {
    const searchFiltered = orders.filter(order => {
      const searchLower = searchTerm.toLowerCase();
      const customerName = order.customer 
        ? `${order.customer.first_name} ${order.customer.last_name}`.toLowerCase()
        : '';
      const orderNumber = order.order_number.toLowerCase();
      const itemsText = order.items?.map((item: any) => `${item.quantity}x ${item.name}`).join(', ').toLowerCase() || '';
      const phoneNumber = order.customer?.phone_number?.toLowerCase() || '';
      const phone = order.customer?.phone?.toLowerCase() || '';
      
      return customerName.includes(searchLower) || 
             orderNumber.includes(searchLower) || 
             itemsText.includes(searchLower) ||
             phoneNumber.includes(searchLower) ||
             phone.includes(searchLower);
    });

    const enhancedFiltered = searchFiltered.filter(applyEnhancedFilters);

    const late = enhancedFiltered.filter(order => isOrderLate(order));
    const pending = enhancedFiltered.filter(order => {
      const status = order.status?.trim() || '';
      return status === 'Pending';
    });
    const inProgress = enhancedFiltered.filter(order => {
      const status = order.status?.trim() || '';
      return status === 'In Progress';
    });
    const ready = enhancedFiltered.filter(order => {
      const status = order.status?.trim() || '';
      return status === 'Ready';
    });
    const completed = enhancedFiltered.filter(order => {
      const status = order.status?.trim() || '';
      return status === 'Customer Received';
    });
    const others = enhancedFiltered.filter(order => {
      const status = order.status?.trim() || '';
      return status === 'Cancelled' || status === 'Other';
    });
    
    // Filter out excluded orders from all_orders display
    const allOrdersFiltered = enhancedFiltered.filter(order => categorizeOrder(order) !== 'excluded');

    const orderCounts = {
      all_orders: allOrdersFiltered.length,
      late: late.length,
      pending: pending.length,
      in_progress: inProgress.length,
      ready: ready.length,
      completed: completed.length,
      others: others.length,
    };

    let filteredOrders = [];
    switch (activeFilter) {
      case 'all_orders':
        filteredOrders = allOrdersFiltered;
        break;
      case 'late':
        filteredOrders = late;
        break;
      case 'pending':
        filteredOrders = pending;
        break;
      case 'in_progress':
        filteredOrders = inProgress;
        break;
      case 'ready':
        filteredOrders = ready;
        break;
      case 'completed':
        filteredOrders = completed;
        break;
      case 'others':
        filteredOrders = others;
        break;
      default:
        filteredOrders = allOrdersFiltered;
    }

    return {
      filteredOrders,
      orderCounts,
      totalFilteredCount: filteredOrders.length
    };
  }, [orders, searchTerm, activeFilter, enhancedFilters]);
};
