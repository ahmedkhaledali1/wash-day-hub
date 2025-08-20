
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CreditCard } from 'lucide-react';
import { formatCurrency, getPaymentMethodDisplay } from './utils/orderUtils';

interface PaymentInformationCardProps {
  order: any;
  total: number;
}

export const PaymentInformationCard: React.FC<PaymentInformationCardProps> = ({ order, total }) => {
  const amountReceived = order?.amount_received || 0;
  const adjustmentAmount = order?.adjustment_amount || 0;
  const remainingBalance = Math.max(0, total - amountReceived);
  const deductions = adjustmentAmount < 0 ? Math.abs(adjustmentAmount) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-4 w-4" />
          Payment Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Payment Method</p>
            <p>{getPaymentMethodDisplay(order)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Payment Timing</p>
            <p className="capitalize">{order?.payment_timing || 'N/A'}</p>
          </div>
        </div>

        <Separator />

        {/* Financial Breakdown */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-700">Financial Breakdown</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Amount</p>
              <p className="font-semibold text-lg">{formatCurrency(total)}</p>
            </div>
            
            {deductions > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-500">Deductions</p>
                <p className="font-semibold text-red-600">-{formatCurrency(deductions)}</p>
              </div>
            )}
            
            {adjustmentAmount > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-500">Additional Charges</p>
                <p className="font-semibold text-green-600">+{formatCurrency(adjustmentAmount)}</p>
              </div>
            )}
            
            <div>
              <p className="text-sm font-medium text-gray-500">Paid Amount</p>
              <p className={`font-semibold ${amountReceived > 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {formatCurrency(amountReceived)}
              </p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Remaining Balance</p>
              <p className={`font-semibold text-lg ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(remainingBalance)}
              </p>
            </div>
          </div>

          {/* Payment Status Indicator */}
          <div className="mt-4 p-3 rounded-lg bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Payment Status:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                remainingBalance === 0 
                  ? 'bg-green-100 text-green-800' 
                  : remainingBalance < total 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-red-100 text-red-800'
              }`}>
                {remainingBalance === 0 ? 'Fully Paid' : remainingBalance < total ? 'Partially Paid' : 'Unpaid'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
