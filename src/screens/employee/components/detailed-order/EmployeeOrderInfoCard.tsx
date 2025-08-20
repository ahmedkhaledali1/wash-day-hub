
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Hash, UserPlus, QrCode, CreditCard } from 'lucide-react';
import { StatusDropdown } from '../../tabs/components/StatusDropdown';
import { StatusSelection } from '@/components/ui/status-selector';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

interface EmployeeOrderInfoCardProps {
  order: {
    id: string;
    order_number: string;
    status: string;
    created_at: string;
    total_amount: number;
  };
  hasCustomer?: boolean;
  onStatusUpdate?: (statusSelection: StatusSelection) => void;
  onAssignCustomer?: () => void;
  onShowQRCode?: () => void;
  onReceivePayment?: () => void;
}

export const EmployeeOrderInfoCard: React.FC<EmployeeOrderInfoCardProps> = ({ 
  order, 
  hasCustomer = false,
  onStatusUpdate,
  onAssignCustomer,
  onShowQRCode,
  onReceivePayment
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'in_progress':
        return 'bg-blue-500';
      case 'ready':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            {getShortOrderNumber(order.order_number)}
          </span>
          {onStatusUpdate && (
            <StatusDropdown 
              status={order.status}
              onStatusUpdate={onStatusUpdate}
            />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Created
            </p>
            <p className="font-medium text-sm">{formatDate(order.created_at)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Total</p>
            <p className="font-bold text-lg text-green-600">{formatCurrency(order.total_amount)}</p>
          </div>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-center gap-3">
            {!hasCustomer && onAssignCustomer && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onAssignCustomer();
                }}
                className="flex items-center gap-2 px-3 py-2 h-10"
              >
                <UserPlus className="h-4 w-4" />
                <span className="text-xs font-medium">Assign</span>
              </Button>
            )}
            {onShowQRCode && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onShowQRCode();
                }}
                className="flex items-center gap-2 px-3 py-2 h-10"
              >
                <QrCode className="h-4 w-4" />
                <span className="text-xs font-medium">QR Code</span>
              </Button>
            )}
            {onReceivePayment && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onReceivePayment();
                }}
                className="flex items-center gap-2 px-3 py-2 h-10"
              >
                <CreditCard className="h-4 w-4" />
                <span className="text-xs font-medium">Payment</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
