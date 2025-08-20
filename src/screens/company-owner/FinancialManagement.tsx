
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { OwnerPaymentReceptionModal } from '@/components/ui/owner-payment-reception-modal';
import FinancialStats from './components/FinancialStats';
import BillingOverview from './components/BillingOverview';
import CashReceived from './components/CashReceived';
import AccountsReceivable from './components/AccountsReceivable';
import FinancialAuditLog from './components/FinancialAuditLog';
import { DateRangeFilter } from './components/DateRangeFilter';
import { DollarSign } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

interface FinancialManagementProps {
  onBack: () => void;
}

export type DateRange = {
  from: Date;
  to: Date;
  label: string;
};

const FinancialManagement = ({ onBack }: FinancialManagementProps) => {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(new Date().setHours(0, 0, 0, 0)),
    to: new Date(new Date().setHours(23, 59, 59, 999)),
    label: 'Today'
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const queryClient = useQueryClient();

  const handlePaymentSuccess = () => {
    // Refresh financial data after payment
    queryClient.invalidateQueries({ queryKey: ['financial-data'] });
  };

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Financial Management</h1>
            <p className="text-muted-foreground text-sm">Monitor billing, cash flow, and receivables</p>
          </div>
          <DateRangeFilter dateRange={dateRange} onDateRangeChange={setDateRange} />
        </div>

        {/* Stats Section */}
        <FinancialStats dateRange={dateRange} />

        {/* Tabs Section */}
        <div className="space-y-6">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="cash">Cash</TabsTrigger>
              <TabsTrigger value="receivables">Receivables</TabsTrigger>
              <TabsTrigger value="audit">Audit Log</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <BillingOverview dateRange={dateRange} />
                <AccountsReceivable dateRange={dateRange} showSummary />
              </div>
            </TabsContent>

            <TabsContent value="billing">
              <BillingOverview dateRange={dateRange} detailed />
            </TabsContent>

            <TabsContent value="cash">
              <CashReceived dateRange={dateRange} />
            </TabsContent>

            <TabsContent value="receivables">
              <AccountsReceivable dateRange={dateRange} />
            </TabsContent>

            <TabsContent value="audit">
              <FinancialAuditLog dateRange={dateRange} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Floating Action Button for Receive Payment */}
      <FloatingActionButton
        onClick={() => setShowPaymentModal(true)}
        icon={<DollarSign className="h-6 w-6" />}
        label="Receive Payment"
        className="bg-green-600 hover:bg-green-700"
      />

      {/* Payment Reception Modal */}
      <OwnerPaymentReceptionModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
};

export default FinancialManagement;
