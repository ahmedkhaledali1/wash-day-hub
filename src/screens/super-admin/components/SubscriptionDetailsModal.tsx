
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, DollarSign, Building2, User, Clock } from 'lucide-react';

interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  billing_period: string;
  amount_paid: number;
  start_date: string;
  end_date: string;
  company: { name: string };
  plan: {
    id: string;
    name: string;
    description: string;
    monthly_price: number;
    annual_price: number;
    features: string[];
  };
}

interface SubscriptionDetailsModalProps {
  subscription: CompanySubscription | null;
  isOpen: boolean;
  onClose: () => void;
  paymentHistory?: Array<{
    id: string;
    amount: number;
    payment_date: string;
    billing_period: string;
    payment_method: string;
    notes?: string;
  }>;
}

const SubscriptionDetailsModal = ({ 
  subscription, 
  isOpen, 
  onClose, 
  paymentHistory = [] 
}: SubscriptionDetailsModalProps) => {
  if (!subscription) return null;

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'expired':
        return <Badge variant="destructive">Expired</Badge>;
      case 'suspended':
        return <Badge variant="secondary">Suspended</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const daysUntilExpiration = Math.ceil(
    (new Date(subscription.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {subscription.company.name} - Subscription Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Subscription Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Subscription Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Plan:</span>
                  <Badge variant="outline">{subscription.plan.name}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status:</span>
                  {getStatusBadge(subscription.status)}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Billing:</span>
                  <span className="capitalize">{subscription.billing_period}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Amount Paid:</span>
                  <span className="font-medium">{formatCurrency(subscription.amount_paid)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Started:</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-gray-400" />
                    <span>{formatDate(subscription.start_date)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Expires:</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-gray-400" />
                    <span>{formatDate(subscription.end_date)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Days Remaining:</span>
                  <span className={`font-medium ${
                    daysUntilExpiration < 0 ? 'text-red-600' : 
                    daysUntilExpiration < 30 ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {daysUntilExpiration < 0 ? 'Expired' : `${daysUntilExpiration} days`}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Plan Features */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Plan Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subscription.plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {paymentHistory.length > 0 ? (
                <div className="space-y-3">
                  {paymentHistory.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="font-medium">{formatCurrency(payment.amount)}</p>
                          <p className="text-sm text-gray-600 capitalize">
                            {payment.billing_period} • {payment.payment_method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatDate(payment.payment_date)}</p>
                        {payment.notes && (
                          <p className="text-xs text-gray-500">{payment.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No payment history available</p>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionDetailsModal;
