
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';
import { useFinancialData } from '../hooks/useFinancialData';
import { DateRange } from '../FinancialManagement';
import { format } from 'date-fns';
import { DollarSign } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface BillingOverviewProps {
  dateRange: DateRange;
  detailed?: boolean;
}

const BillingOverview = ({ dateRange, detailed = false }: BillingOverviewProps) => {
  const { data, isLoading } = useFinancialData(dateRange);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleReceivePayment = (order: any) => {
    setSelectedOrder(order);
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedOrder(null);
  };

  const handlePaymentSuccess = () => {
    // Invalidate and refetch financial data
    queryClient.invalidateQueries({ queryKey: ['financial-data'] });
    
    toast({
      title: "Payment Received",
      description: "Payment has been successfully recorded",
    });
    
    handleClosePaymentModal();
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Billing Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getPaymentStatusBadge = (order: any) => {
    const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
    const received = order.amount_received || 0;
    
    if (received >= totalDue) {
      return <Badge variant="default" className="bg-green-500">Paid</Badge>;
    } else if (received > 0) {
      return <Badge variant="secondary">Partial</Badge>;
    } else {
      return <Badge variant="destructive">Unpaid</Badge>;
    }
  };

  const hasOutstandingBalance = (order: any) => {
    const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
    const received = order.amount_received || 0;
    return totalDue > received;
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Billing Overview</CardTitle>
          <p className="text-sm text-muted-foreground">
            Orders billed during selected period
          </p>
        </CardHeader>
        <CardContent>
          {data?.billedOrders?.length > 0 ? (
            <div className="space-y-4">
              {!detailed && (
                <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {data.billedOrders.filter(o => {
                        const totalDue = (o.total_amount || 0) + (o.adjustment_amount || 0);
                        return (o.amount_received || 0) >= totalDue;
                      }).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Paid</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {data.billedOrders.filter(o => {
                        const totalDue = (o.total_amount || 0) + (o.adjustment_amount || 0);
                        const received = o.amount_received || 0;
                        return received > 0 && received < totalDue;
                      }).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Partial</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {data.billedOrders.filter(o => (o.amount_received || 0) === 0).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Unpaid</div>
                  </div>
                </div>
              )}

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.billedOrders.slice(0, detailed ? undefined : 10).map((order) => {
                    const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{getShortOrderNumber(order.order_number)}</TableCell>
                        <TableCell>{format(new Date(order.created_at), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>
                          {order.customer?.first_name && order.customer?.last_name 
                            ? `${order.customer.first_name} ${order.customer.last_name}`
                            : 'Walk-in Customer'
                          }
                        </TableCell>
                        <TableCell>${totalDue.toFixed(2)}</TableCell>
                        <TableCell>${(order.amount_received || 0).toFixed(2)}</TableCell>
                        <TableCell>{getPaymentStatusBadge(order)}</TableCell>
                        <TableCell>
                          {hasOutstandingBalance(order) ? (
                            <Button
                              size="sm"
                              onClick={() => handleReceivePayment(order)}
                              className="gap-1"
                            >
                              <DollarSign className="h-3 w-3" />
                              Receive Payment
                            </Button>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No orders billed in this period
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Reception Modal */}
      <PaymentReceptionModal
        open={showPaymentModal}
        onClose={handleClosePaymentModal}
        order={selectedOrder}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
};

export default BillingOverview;
