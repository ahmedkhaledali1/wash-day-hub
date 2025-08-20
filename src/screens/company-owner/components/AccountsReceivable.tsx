
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PaymentReceptionModal } from '@/components/ui/payment-reception-modal';
import { useFinancialData } from '../hooks/useFinancialData';
import { DateRange } from '../FinancialManagement';
import { format, differenceInDays } from 'date-fns';
import { DollarSign } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface AccountsReceivableProps {
  dateRange: DateRange;
  showSummary?: boolean;
}

const AccountsReceivable = ({ dateRange, showSummary = false }: AccountsReceivableProps) => {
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
          <CardTitle>Accounts Receivable</CardTitle>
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

  const getDaysOverdue = (createdAt: string) => {
    return differenceInDays(new Date(), new Date(createdAt));
  };

  const getOverdueBadge = (daysOverdue: number) => {
    if (daysOverdue <= 7) {
      return <Badge variant="secondary">Recent</Badge>;
    } else if (daysOverdue <= 30) {
      return <Badge variant="outline" className="border-yellow-500 text-yellow-700">1-30 days</Badge>;
    } else if (daysOverdue <= 60) {
      return <Badge variant="outline" className="border-orange-500 text-orange-700">31-60 days</Badge>;
    } else {
      return <Badge variant="destructive">60+ days</Badge>;
    }
  };

  // Aging analysis
  const agingBuckets = data?.outstandingOrders?.reduce((acc, order) => {
    const daysOverdue = getDaysOverdue(order.created_at);
    const outstanding = ((order.total_amount || 0) + (order.adjustment_amount || 0)) - (order.amount_received || 0);
    
    if (daysOverdue <= 7) {
      acc.recent += outstanding;
    } else if (daysOverdue <= 30) {
      acc.thirtyDays += outstanding;
    } else if (daysOverdue <= 60) {
      acc.sixtyDays += outstanding;
    } else {
      acc.overSixty += outstanding;
    }
    return acc;
  }, { recent: 0, thirtyDays: 0, sixtyDays: 0, overSixty: 0 }) || { recent: 0, thirtyDays: 0, sixtyDays: 0, overSixty: 0 };

  return (
    <div className="space-y-6">
      {showSummary && (
        <Card>
          <CardHeader>
            <CardTitle>Aging Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 border rounded-lg">
                <div className="text-lg font-bold">${agingBuckets.recent.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Recent (0-7 days)</div>
              </div>
              <div className="text-center p-3 border rounded-lg border-yellow-200">
                <div className="text-lg font-bold text-yellow-700">${agingBuckets.thirtyDays.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">8-30 days</div>
              </div>
              <div className="text-center p-3 border rounded-lg border-orange-200">
                <div className="text-lg font-bold text-orange-700">${agingBuckets.sixtyDays.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">31-60 days</div>
              </div>
              <div className="text-center p-3 border rounded-lg border-red-200">
                <div className="text-lg font-bold text-red-700">${agingBuckets.overSixty.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">60+ days</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Outstanding Orders</CardTitle>
          <p className="text-sm text-muted-foreground">
            Orders with unpaid or partially paid amounts
          </p>
        </CardHeader>
        <CardContent>
          {data?.outstandingOrders?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total Due</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Outstanding</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.outstandingOrders.map((order) => {
                  const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
                  const received = order.amount_received || 0;
                  const outstanding = totalDue - received;
                  const daysOverdue = getDaysOverdue(order.created_at);
                  
                  return (
                    <TableRow key={order.id} className={daysOverdue > 60 ? 'bg-red-50' : daysOverdue > 30 ? 'bg-orange-50' : daysOverdue > 7 ? 'bg-yellow-50' : ''}>
                      <TableCell className="font-medium">{getShortOrderNumber(order.order_number)}</TableCell>
                      <TableCell>{format(new Date(order.created_at), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>
                        {order.customer?.first_name && order.customer?.last_name 
                          ? `${order.customer.first_name} ${order.customer.last_name}`
                          : 'Walk-in Customer'
                        }
                      </TableCell>
                      <TableCell>${totalDue.toFixed(2)}</TableCell>
                      <TableCell>${received.toFixed(2)}</TableCell>
                      <TableCell className="font-medium text-red-600">
                        ${outstanding.toFixed(2)}
                      </TableCell>
                      <TableCell>{daysOverdue}</TableCell>
                      <TableCell>{getOverdueBadge(daysOverdue)}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          onClick={() => handleReceivePayment(order)}
                          className="gap-1"
                        >
                          <DollarSign className="h-3 w-3" />
                          Receive Payment
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No outstanding orders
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
    </div>
  );
};

export default AccountsReceivable;
