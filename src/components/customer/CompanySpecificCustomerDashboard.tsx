
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Clock, CheckCircle, User, Loader } from 'lucide-react';

const CompanySpecificCustomerDashboard = () => {
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get customer info from temporary session
    const tempSession = localStorage.getItem('temp_customer_session');
    if (tempSession) {
      try {
        const sessionData = JSON.parse(tempSession);
        console.log('Customer dashboard: Found temp session', sessionData);
        setCustomerInfo(sessionData.customer);
        setOrder(sessionData.order);
        
        // Clear the temporary session after use
        localStorage.removeItem('temp_customer_session');
      } catch (error) {
        console.error('Error parsing temp session:', error);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader className="h-4 w-4 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatItems = (items: any[]) => {
    if (!items || items.length === 0) return 'No items';
    return items.map(item => `${item.name} (${item.quantity})`).join(', ');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                Welcome, {customerInfo?.first_name || 'Customer'}!
              </h1>
              <p className="text-gray-600">Track your laundry orders and manage your account</p>
              {order?.company && (
                <p className="text-sm text-gray-500">Serviced by {order.company.name}</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{order ? 1 : 0}</div>
              <p className="text-xs text-muted-foreground">Currently being processed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ready for Pickup</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {order?.status?.toLowerCase() === 'ready' ? 1 : 0}
              </div>
              <p className="text-xs text-muted-foreground">Ready to collect</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${order?.total_amount ? order.total_amount.toFixed(2) : '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">Current order value</p>
            </CardContent>
          </Card>
        </div>

        {/* Current Order */}
        <Card>
          <CardHeader>
            <CardTitle>Your Order</CardTitle>
            <CardDescription>
              {order ? 'Your current laundry order details' : 'No active orders found'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order ? (
                <div className="flex items-center justify-between p-4 border rounded-lg bg-white">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Package className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{order.order_number}</h4>
                        <p className="text-sm text-gray-600">
                          {formatItems(order.items)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Total: ${order.total_amount ? order.total_amount.toFixed(2) : '0.00'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(order.created_at).toLocaleDateString()}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-gray-500">
                            Notes: {order.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status || 'Pending'}
                  </Badge>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                  <p className="text-gray-600">
                    Your orders will appear here once you place them through our QR system.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Customer Info */}
        {customerInfo && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your customer profile details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <p className="text-sm text-gray-900">
                    {customerInfo.first_name} {customerInfo.last_name}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <p className="text-sm text-gray-900">
                    {customerInfo.phone_number || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <p className="text-sm text-gray-900">
                    {customerInfo.email || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Customer ID</label>
                  <p className="text-sm text-gray-900 font-mono">
                    {customerInfo.id?.substring(0, 8)}...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CompanySpecificCustomerDashboard;
