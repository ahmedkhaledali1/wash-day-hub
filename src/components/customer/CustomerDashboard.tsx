
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Phone, Mail, Building2, Package, Clock, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import type { Json } from '@/integrations/supabase/types';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  items: Json;
  created_at: string;
  pickup_date?: string;
  delivery_date?: string;
  notes?: string;
}

interface Company {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

const CustomerDashboard = () => {
  const { user, profile, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      fetchCustomerData();
    }
  }, [profile]);

  const fetchCustomerData = async () => {
    if (!profile?.company_id) return;

    try {
      setLoading(true);

      // Fetch company information
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('id', profile.company_id)
        .single();

      if (companyError) {
        console.error('Error fetching company:', companyError);
      } else {
        setCompany(companyData);
      }

      // Fetch customer's orders
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', user?.id)
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false });

      if (ordersError) {
        console.error('Error fetching orders:', ordersError);
        toast({
          title: "Error",
          description: "Failed to load your orders",
          variant: "destructive",
        });
      } else {
        setOrders(ordersData || []);
      }
    } catch (error) {
      console.error('Error fetching customer data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'in_progress':
        return <Package className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const renderOrderItems = (items: Json) => {
    if (!items) return null;
    
    try {
      const itemsArray = Array.isArray(items) ? items : JSON.parse(items as string);
      if (!Array.isArray(itemsArray)) return null;
      
      return itemsArray.map((item: any, index: number) => (
        <div key={index} className="text-sm flex justify-between">
          <span>{item.name} × {item.quantity}</span>
          {item.price && <span>${(item.price * item.quantity).toFixed(2)}</span>}
        </div>
      ));
    } catch (error) {
      console.error('Error parsing order items:', error);
      return <div className="text-sm text-gray-500">Unable to display items</div>;
    }
  };

  const getItemsCount = (items: Json): number => {
    if (!items) return 0;
    
    try {
      const itemsArray = Array.isArray(items) ? items : JSON.parse(items as string);
      return Array.isArray(itemsArray) ? itemsArray.length : 0;
    } catch (error) {
      console.error('Error parsing items count:', error);
      return 0;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {company?.name || 'Customer Dashboard'}
                </h1>
                <p className="text-sm text-gray-500">Welcome back, {profile?.first_name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Customer Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Phone className="h-5 w-5" />
              <span>Your Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium">{profile?.first_name} {profile?.last_name}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Phone Number</p>
                <p className="font-medium">{profile?.phone_number}</p>
              </div>
              {profile?.email && (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{profile.email}</p>
                </div>
              )}
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Company</p>
                <p className="font-medium">{company?.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Your Orders</span>
            </CardTitle>
            <CardDescription>
              Track your orders with {company?.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                <p className="text-gray-500">
                  Your orders will appear here once they're created.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-lg">#{order.order_number}</h4>
                        <p className="text-sm text-gray-500">
                          Created {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={`${getStatusColor(order.status)} flex items-center space-x-1`}>
                        {getStatusIcon(order.status)}
                        <span className="capitalize">{order.status.replace('_', ' ')}</span>
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="font-medium">${order.total_amount || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Items</p>
                        <p className="font-medium">{getItemsCount(order.items)} item(s)</p>
                      </div>
                      {order.pickup_date && (
                        <div>
                          <p className="text-sm text-gray-600">Pickup Date</p>
                          <p className="font-medium">
                            {new Date(order.pickup_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {order.delivery_date && (
                        <div>
                          <p className="text-sm text-gray-600">Delivery Date</p>
                          <p className="font-medium">
                            {new Date(order.delivery_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {order.items && getItemsCount(order.items) > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Order Items:</p>
                        <div className="space-y-1">
                          {renderOrderItems(order.items)}
                        </div>
                      </div>
                    )}

                    {order.notes && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm text-gray-600">Notes:</p>
                        <p className="text-sm">{order.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Company Contact Info */}
        {company && (company.email || company.phone) && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Contact {company.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {company.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span>{company.phone}</span>
                  </div>
                )}
                {company.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span>{company.email}</span>
                  </div>
                )}
              </div>
              {company.address && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Address</p>
                  <p>{company.address}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
