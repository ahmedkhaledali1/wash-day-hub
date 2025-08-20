
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Search, Download, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { useFinancialData } from '../hooks/useFinancialData';
import { DateRange } from '../FinancialManagement';
import { formatCurrency } from '@/lib/currency';

interface CashReceivedAnalyticsProps {
  dateRange: DateRange;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const CashReceivedAnalytics: React.FC<CashReceivedAnalyticsProps> = ({ dateRange }) => {
  const { data, isLoading } = useFinancialData(dateRange);
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-32 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const paidOrders = data?.paidOrders || [];
  
  // Filter orders based on search and payment method
  const filteredOrders = paidOrders.filter(order => {
    const matchesSearch = searchTerm === '' || 
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${order.customer?.first_name} ${order.customer?.last_name}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMethod = filterMethod === 'all' || order.payment_method === filterMethod;
    
    return matchesSearch && matchesMethod;
  });

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    } else {
      return (b.amount_received || 0) - (a.amount_received || 0);
    }
  });

  // Group payments by method for pie chart
  const paymentsByMethod = paidOrders.reduce((acc: Record<string, number>, order) => {
    const method = order.payment_method || 'Unknown';
    acc[method] = (acc[method] || 0) + (order.amount_received || 0);
    return acc;
  }, {});

  const pieData = Object.entries(paymentsByMethod).map(([method, amount]) => ({
    name: method,
    value: amount,
    percentage: ((amount / data?.totalCashReceived || 0) * 100).toFixed(1)
  }));

  // Group payments by day for bar chart
  const paymentsByDay = paidOrders.reduce((acc: Record<string, number>, order) => {
    const date = new Date(order.updated_at).toLocaleDateString();
    acc[date] = (acc[date] || 0) + (order.amount_received || 0);
    return acc;
  }, {});

  const barData = Object.entries(paymentsByDay)
    .map(([date, amount]) => ({ date, amount }))
    .slice(-7); // Last 7 days

  const averagePayment = paidOrders.length > 0 ? (data?.totalCashReceived || 0) / paidOrders.length : 0;
  const uniqueMethods = [...new Set(paidOrders.map(order => order.payment_method))].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Received</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(data?.totalCashReceived || 0)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Payments Count</p>
                <p className="text-2xl font-bold">{paidOrders.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Payment</p>
                <p className="text-2xl font-bold">{formatCurrency(averagePayment)}</p>
              </div>
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Collection Rate</p>
                <p className="text-2xl font-bold">
                  {data?.totalBilled ? ((data.totalCashReceived / data.totalBilled) * 100).toFixed(1) : 0}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Cash Collection */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Cash Collection</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => [formatCurrency(value as number), 'Amount']} />
                <Bar dataKey="amount" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatCurrency(value as number), 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search orders or customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-xs"
              />
            </div>
            
            <Select value={filterMethod} onValueChange={setFilterMethod}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                {uniqueMethods.map(method => (
                  <SelectItem key={method} value={method}>{method}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: 'date' | 'amount') => setSortBy(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Sort by Date</SelectItem>
                <SelectItem value="amount">Sort by Amount</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {sortedOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No payments found matching your criteria
              </div>
            ) : (
              sortedOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="font-medium">Order #{order.order_number}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.customer?.first_name && order.customer?.last_name 
                          ? `${order.customer.first_name} ${order.customer.last_name}`
                          : 'Walk-in Customer'
                        }
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.updated_at).toLocaleDateString()} at {new Date(order.updated_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <Badge variant="outline">{order.payment_method || 'N/A'}</Badge>
                    <div className="text-right">
                      <p className="font-bold text-green-600">
                        {formatCurrency(order.amount_received || 0)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Total: {formatCurrency(order.total_amount || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
