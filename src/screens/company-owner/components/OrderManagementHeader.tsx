
import React from 'react';

interface OrderManagementHeaderProps {
  onBack: () => void;
}

export const OrderManagementHeader: React.FC<OrderManagementHeaderProps> = ({ onBack }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold">Order Management</h1>
      <p className="text-gray-600">View and manage all orders for your company</p>
    </div>
  );
};
