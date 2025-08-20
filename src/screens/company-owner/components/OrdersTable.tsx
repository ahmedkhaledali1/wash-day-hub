
import React, { useState } from 'react';
import { StatusSelection } from '@/components/ui/status-selector';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Camera, Calendar, QrCode, Copy, User, UserPlus, Link } from 'lucide-react';
import { DetailedOrderView } from './DetailedOrderView';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { generateOrderUrl, copyToClipboard } from '@/utils/orderUtils';
import { toast } from '@/hooks/use-toast';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface OrdersTableProps {
  orders: any[];
  selectedOrderId: string | null;
  onOrderSelect: (orderId: string) => void;
  onOrderDeselect: () => void;
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  getItemsDisplay: (items: any[]) => string;
}

export const OrdersTable: React.FC<OrdersTableProps> = ({
  orders,
  selectedOrderId,
  onOrderSelect,
  onOrderDeselect,
  onUpdateStatus,
  getItemsDisplay
}) => {
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [qrModalOrder, setQrModalOrder] = useState<any>(null);
  const [customerModalOrder, setCustomerModalOrder] = useState<any>(null);

  const formatCurrency = (amount: number | null) => {
    return amount ? `$${amount.toFixed(2)}` : '$0.00';
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentBadgeColor = (paymentTiming: string | null) => {
    switch (paymentTiming) {
      case 'pay_now':
        return 'bg-green-100 text-green-800';
      case 'pay_later':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTotal = (order: any) => {
    if (!Array.isArray(order.items)) return 0;
    const subtotal = order.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    return subtotal + (order.adjustment_amount || 0);
  };

  const calculateRemainingBalance = (order: any) => {
    const total = calculateTotal(order);
    const amountReceived = order.amount_received || 0;
    return Math.max(0, total - amountReceived);
  };

  const handleViewDetails = (order: any) => {
    setSelectedOrder(order);
    setShowDetailedView(true);
  };

  const handleCopyOrderLink = async (order: any) => {
    const orderUrl = generateOrderUrl(order.qr_code_token);
    const success = await copyToClipboard(orderUrl);
    
    if (success) {
      toast({
        title: "Success",
        description: "Order link copied to clipboard",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to copy order link",
        variant: "destructive",
      });
    }
  };

  const handleShowQRCode = (order: any) => {
    setQrModalOrder(order);
  };

  const handleAssignCustomer = (order: any) => {
    setCustomerModalOrder(order);
  };

  const handleCustomerAssigned = () => {
    setCustomerModalOrder(null);
    // Refresh the orders list
    window.location.reload();
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">All Orders</h2>
          <p className="text-sm text-gray-600">Complete order history with detailed information</p>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Paid Amount</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Ready Date</TableHead>
                <TableHead>Pictures</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Order Link</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const total = calculateTotal(order);
                const remainingBalance = calculateRemainingBalance(order);
                const amountReceived = order.amount_received || 0;
                const hasPictures = order.pictures_urls && Array.isArray(order.pictures_urls) && order.pictures_urls.length > 0;
                const hasCustomer = !!order.customer;
                
                return (
                  <TableRow key={order.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm">
                      {getShortOrderNumber(order.order_number)}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">
                          {order.employee ? `${order.employee.first_name} ${order.employee.last_name}` : 'N/A'}
                        </div>
                        <div className="text-gray-500 text-xs">ID: {order.employee_id.slice(0, 8)}...</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {hasCustomer ? (
                        <div className="text-sm">
                          <div className="font-medium flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {`${order.customer.first_name} ${order.customer.last_name}`}
                          </div>
                          <div className="text-gray-500 text-xs">{order.customer.phone_number}</div>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAssignCustomer(order)}
                          className="text-xs flex items-center gap-1"
                        >
                          <UserPlus className="h-3 w-3" />
                          Assign Customer
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">
                          {Array.isArray(order.items) ? order.items.length : 0} items
                        </div>
                        <div className="text-gray-500 text-xs truncate max-w-32">
                          {getItemsDisplay(order.items)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-sm">
                        {formatCurrency(total)}
                        {order.adjustment_amount !== 0 && (
                          <div className={`text-xs ${order.adjustment_amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            Adj: {order.adjustment_amount > 0 ? '+' : ''}{formatCurrency(order.adjustment_amount)}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`font-semibold text-sm ${amountReceived > 0 ? 'text-green-600' : 'text-gray-600'}`}>
                        {formatCurrency(amountReceived)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`font-semibold text-sm ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(remainingBalance)}
                        {remainingBalance === 0 && (
                          <div className="text-xs text-green-600">Paid</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          {formatDate(order.ready_date)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Camera className={`h-4 w-4 ${hasPictures ? 'text-green-600' : 'text-gray-300'}`} />
                        <span className={`text-xs ${hasPictures ? 'text-green-600' : 'text-gray-400'}`}>
                          {hasPictures ? order.pictures_urls.length : '0'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'pending' ? 'secondary' : 'default'}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyOrderLink(order)}
                          className="h-8 w-8 p-0"
                          title="Copy order link"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShowQRCode(order)}
                          className="h-8 w-8 p-0"
                          title="Show QR code"
                        >
                          <QrCode className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(order)}
                          className="flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Detailed Order View Modal */}
      <DetailedOrderView
        order={selectedOrder}
        open={showDetailedView}
        onClose={() => setShowDetailedView(false)}
        getItemsDisplay={getItemsDisplay}
      />

      {/* QR Code Modal */}
      {qrModalOrder && (
        <QRCodeModal
          open={!!qrModalOrder}
          onClose={() => setQrModalOrder(null)}
          orderNumber={qrModalOrder.order_number}
          qrCodeUrl={generateOrderUrl(qrModalOrder.qr_code_token)}
        />
      )}

      {/* Customer Assignment Modal */}
      {customerModalOrder && (
        <CustomerAssignmentModal
          open={!!customerModalOrder}
          onClose={() => setCustomerModalOrder(null)}
          orderId={customerModalOrder.id}
          orderNumber={customerModalOrder.order_number}
          onCustomerAssigned={handleCustomerAssigned}
          onCreateNewCustomer={() => setCustomerModalOrder(null)}
        />
      )}
    </>
  );
};
