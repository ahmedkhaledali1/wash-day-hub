
import React from 'react';
import { useOrderManagement } from './hooks/useOrderManagement';
import { AttentionRequiredOrders } from './components/AttentionRequiredOrders';
import { OrdersTable } from './components/OrdersTable';

interface OrderManagementProps {
  onBack: () => void;
}

const OrderManagement = ({ onBack }: OrderManagementProps) => {
  const {
    orders,
    loading,
    updateOrderStatus,
    getItemsDisplay
  } = useOrderManagement();

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Order Management</h1>
        <p className="text-gray-600">View and manage all orders for your company</p>
      </div>

      <AttentionRequiredOrders
        orders={orders}
        selectedOrderId={null}
        onOrderSelect={() => {}}
        onOrderDeselect={() => {}}
        onUpdateStatus={updateOrderStatus}
      />

      <OrdersTable
        orders={orders}
        selectedOrderId={null}
        onOrderSelect={() => {}}
        onOrderDeselect={() => {}}
        onUpdateStatus={updateOrderStatus}
        getItemsDisplay={getItemsDisplay}
      />
    </div>
  );
};

export default OrderManagement;
