
import React from 'react';
import { useDashboardAnalytics } from '../../hooks/useDashboardAnalytics';
import { KPICard } from './KPICard';
import { OrderStatusChart } from './OrderStatusChart';
import { RecentOrdersList } from './RecentOrdersList';
import { AttentionRequiredCard } from './AttentionRequiredCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/currency';
import { 
  DollarSign, 
  Package, 
  TrendingUp, 
  Users, 
  UserCheck, 
  Clock,
  AlertTriangle,
  Building
} from 'lucide-react';

interface AnalyticsDashboardProps {
  setCurrentView: (view: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ setCurrentView }) => {
  const { data: analytics, isLoading } = useDashboardAnalytics();

  const handleViewOrder = (orderId: string) => {
    setCurrentView('orders');
    // Could implement a more specific navigation to the order details
  };

  return (
    <div className="p-6 space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Analytics</h1>
        <p className="text-gray-600">Real-time insights into your laundry business performance</p>
      </div>

      {/* KPIs Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <KPICard
          title="Today's Revenue"
          value={formatCurrency(analytics?.todayRevenue || 0)}
          icon={DollarSign}
          color="text-green-500"
          loading={isLoading}
        />
        <KPICard
          title="Active Orders"
          value={analytics?.activeOrdersCount || 0}
          icon={Package}
          color="text-blue-500"
          loading={isLoading}
        />
        <KPICard
          title="Completion Rate"
          value={`${(analytics?.completionRate || 0).toFixed(1)}%`}
          icon={TrendingUp}
          color="text-purple-500"
          loading={isLoading}
        />
        <KPICard
          title="Average Order Value"
          value={formatCurrency(analytics?.avgOrderValue || 0)}
          icon={DollarSign}
          color="text-orange-500"
          loading={isLoading}
        />
      </div>

      {/* Financial Overview Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              Financial Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Billed</span>
                <span className="font-semibold">{formatCurrency(analytics?.totalBilled || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Cash Received</span>
                <span className="font-semibold text-green-600">{formatCurrency(analytics?.totalReceived || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Outstanding</span>
                <span className="font-semibold text-red-600">{formatCurrency(analytics?.totalOutstanding || 0)}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Collection Rate</span>
                  <span className="font-semibold">{(analytics?.collectionRate || 0).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Business Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Customers</span>
                <span className="font-semibold">{analytics?.totalCustomers || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">New Customers (30d)</span>
                <span className="font-semibold text-green-600">{analytics?.newCustomers || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Orders</span>
                <span className="font-semibold">{analytics?.totalOrders || 0}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Active Employees</span>
                  <span className="font-semibold">{analytics?.employeeCount || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5 text-purple-500" />
              Top Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics?.topServices?.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No service data</p>
              ) : (
                analytics?.topServices?.map((service, index) => (
                  <div key={service.name} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{service.name}</span>
                    <span className="text-sm bg-gray-100 px-2 py-1 rounded">{service.count}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Lists Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <OrderStatusChart data={analytics?.statusCounts || {}} loading={isLoading} />
        <AttentionRequiredCard 
          orders={analytics?.attentionOrders || []} 
          loading={isLoading}
          onViewOrder={handleViewOrder}
        />
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RecentOrdersList 
          orders={analytics?.recentOrders || []} 
          loading={isLoading}
          onViewOrder={handleViewOrder}
        />
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-blue-500" />
              Top Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics?.topCustomers?.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No customer data</p>
              ) : (
                analytics?.topCustomers?.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">
                      {item.customer ? 
                        `${item.customer.first_name} ${item.customer.last_name}` : 
                        'Walk-in Customer'
                      }
                    </span>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {item.orderCount} orders
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => setCurrentView('orders')}
              className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
            >
              <Package className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <span className="text-sm font-medium text-blue-700">Manage Orders</span>
            </button>
            <button
              onClick={() => setCurrentView('customers')}
              className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center"
            >
              <Users className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <span className="text-sm font-medium text-green-700">Customer Management</span>
            </button>
            <button
              onClick={() => setCurrentView('financial')}
              className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center"
            >
              <DollarSign className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <span className="text-sm font-medium text-purple-700">Financial Reports</span>
            </button>
            <button
              onClick={() => setCurrentView('settings')}
              className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-center"
            >
              <Building className="h-8 w-8 text-gray-500 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Settings</span>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
