
import React from 'react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Order } from '../hooks/useCustomerOnboarding';

interface OrderHeaderProps {
  order: Order;
}

export const OrderHeader = ({ order }: OrderHeaderProps) => {
  return (
    <Card className="mb-6">
      <CardHeader className="text-center">
        <CardTitle>{order.company.name}</CardTitle>
        <CardDescription>Order #{order.order_number}</CardDescription>
      </CardHeader>
    </Card>
  );
};
