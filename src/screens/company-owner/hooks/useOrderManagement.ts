
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';
import { StatusSelection } from '@/components/ui/status-selector';

type DatabaseOrder = Database['public']['Tables']['orders']['Row'] & {
  customer?: {
    first_name: string;
    last_name: string;
    phone_number: string;
  };
  employee?: {
    first_name: string;
    last_name: string;
  };
};

export type Order = {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  qr_code_token: string;
  // Enhanced fields for detailed visibility
  payment_timing: string | null;
  payment_method: string | null;
  amount_received: number | null;
  adjustment_amount: number | null;
  ready_date: string | null;
  pickup_date: string | null;
  delivery_date: string | null;
  pictures_urls: string[] | null;
  employee_notes: string | null;
  notes: string | null;
  employee_id: string;
  customer?: {
    first_name: string;
    last_name: string;
    phone_number: string;
  };
  employee?: {
    first_name: string;
    last_name: string;
  };
};

export const useOrderManagement = () => {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customer:profiles!orders_customer_id_fkey(first_name, last_name, phone_number),
          employee:profiles!orders_employee_id_fkey(first_name, last_name)
        `)
        .eq('company_id', profile?.company_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      console.log('Fetched enhanced orders for company owner:', data);
      
      // Transform the data to match our enhanced Order type
      const transformedOrders: Order[] = (data as DatabaseOrder[])?.map(order => ({
        id: order.id,
        order_number: order.order_number,
        items: Array.isArray(order.items) ? order.items : [],
        total_amount: order.total_amount,
        status: order.status,
        created_at: order.created_at,
        updated_at: order.updated_at,
        qr_code_token: order.qr_code_token,
        payment_timing: order.payment_timing,
        payment_method: order.payment_method,
        amount_received: order.amount_received,
        adjustment_amount: order.adjustment_amount,
        ready_date: order.ready_date,
        pickup_date: order.pickup_date,
        delivery_date: order.delivery_date,
        pictures_urls: order.pictures_urls,
        employee_notes: order.employee_notes,
        notes: order.notes,
        employee_id: order.employee_id,
        customer: order.customer,
        employee: order.employee
      })) || [];
      
      setOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, statusSelection: StatusSelection) => {
    try {
      // Get the correct status for database storage
      const dbStatus = statusSelection.primaryStatus === 'Other' 
        ? statusSelection.subStatus?.toLowerCase().replace(' ', '_')
        : statusSelection.primaryStatus.toLowerCase().replace(' ', '_');

      const { error } = await supabase
        .from('orders')
        .update({ status: dbStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order status updated successfully",
      });

      setSelectedOrderId(null);
      fetchOrders();
    } catch (error: any) {
      console.error('Error updating order:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const getItemsDisplay = (items: any[]) => {
    if (!Array.isArray(items) || items.length === 0) {
      return 'No items';
    }
    
    return items.map(item => `${item.name} x${item.quantity}`).join(', ');
  };

  useEffect(() => {
    if (profile?.company_id) {
      fetchOrders();
    }
  }, [profile]);

  return {
    orders,
    loading,
    selectedOrderId,
    setSelectedOrderId,
    updateOrderStatus,
    getItemsDisplay,
    fetchOrders
  };
};
