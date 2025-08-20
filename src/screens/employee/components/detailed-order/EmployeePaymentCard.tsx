
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, CreditCard, Clock } from 'lucide-react';

interface EmployeePaymentCardProps {
  payment: {
    total_amount: number;
    amount_received: number | null;
    payment_method: string | null;
    payment_timing: string | null;
  };
  onReceivePayment?: () => void;
}

export const EmployeePaymentCard: React.FC<EmployeePaymentCardProps> = ({ payment, onReceivePayment }) => {
  const formatCurrency = (amount: number | null) => {
    return amount ? `$${amount.toFixed(2)}` : '$0.00';
  };

  const calculateBalance = () => {
    const total = payment.total_amount || 0;
    const received = payment.amount_received || 0;
    return total - received;
  };

  const getPaymentStatus = () => {
    const balance = calculateBalance();
    if (balance <= 0) return { label: 'Paid', color: 'bg-green-500' };
    if (payment.amount_received && payment.amount_received > 0) return { label: 'Partial', color: 'bg-yellow-500' };
    return { label: 'Unpaid', color: 'bg-red-500' };
  };

  const paymentStatus = getPaymentStatus();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Payment
          </span>
          <Badge className={`${paymentStatus.color} text-white text-xs`}>
            {paymentStatus.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="font-bold text-lg">{formatCurrency(payment.total_amount)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Received</p>
              <p className={`font-medium ${payment.amount_received ? 'text-green-600' : 'text-gray-600'}`}>
                {formatCurrency(payment.amount_received)}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Balance</p>
              <p className={`font-bold text-lg ${calculateBalance() > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(calculateBalance())}
              </p>
            </div>
          </div>
        </div>
        
        {(payment.payment_method || payment.payment_timing) && (
          <div className="border-t pt-4 space-y-2">
            {payment.payment_method && (
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{payment.payment_method}</span>
              </div>
            )}
            {payment.payment_timing && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{payment.payment_timing.replace('_', ' ')}</span>
              </div>
            )}
          </div>
        )}
        
        {onReceivePayment && calculateBalance() > 0 && (
          <div className="border-t pt-4">
            <Button
              onClick={onReceivePayment}
              className="w-full"
              variant="default"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Receive Payment
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
