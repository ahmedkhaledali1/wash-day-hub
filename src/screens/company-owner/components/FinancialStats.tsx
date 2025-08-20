
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, AlertTriangle, PieChart } from 'lucide-react';
import { useFinancialData } from '../hooks/useFinancialData';
import { DateRange } from '../FinancialManagement';
import { formatCurrency } from '@/lib/currency';

interface FinancialStatsProps {
  dateRange: DateRange;
}

const FinancialStats = ({ dateRange }: FinancialStatsProps) => {
  const { data, isLoading } = useFinancialData(dateRange);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-20 mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const collectionRate = data?.totalBilled > 0 ? (data.totalCashReceived / data.totalBilled) * 100 : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(data?.totalBilled || 0)}</div>
          <p className="text-xs text-muted-foreground">
            {data?.billingCount || 0} orders billed
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cash Received</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(data?.totalCashReceived || 0)}
          </div>
          <p className="text-xs text-muted-foreground">
            {data?.paymentsCount || 0} payments received
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Outstanding Amount</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(data?.totalOutstanding || 0)}
          </div>
          <p className="text-xs text-muted-foreground">
            {data?.outstandingCount || 0} unpaid orders
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
          <PieChart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {collectionRate.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Cash received vs billed
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancialStats;
