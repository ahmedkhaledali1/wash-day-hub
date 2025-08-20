
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { StatusSelection } from '@/components/ui/status-selector';

interface ReadyOrder {
  id: string;
  order_number: string;
  ready_date: string;
  status: string;
  created_at: string;
  total_amount: number;
  amount_received: number | null;
  pickup_date: string | null;
  delivery_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  notes: string | null;
  employee_notes: string | null;
  pictures_urls: string[] | null;
  qr_code_token: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
  items: any[];
}

export const useReadyOrders = () => {
  const { profile } = useAuth();
  const [readyOrders, setReadyOrders] = useState<ReadyOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReadyOrders = async () => {
    try {
      const today = new Date();
      today.setHours(23, 59, 59, 999); // End of today

      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          ready_date,
          status,
          created_at,
          total_amount,
          amount_received,
          pickup_date,
          delivery_date,
          payment_method,
          payment_timing,
          notes,
          employee_notes,
          pictures_urls,
          items,
          qr_code_token,
          customer:profiles!orders_customer_id_fkey(id, first_name, last_name, phone_number, email)
        `)
        .eq('company_id', profile?.company_id)
        .not('ready_date', 'is', null)
        .lte('ready_date', today.toISOString())
        .neq('status', 'completed')
        .neq('status', 'delivered')
        .neq('status', 'cancelled')
        .order('ready_date', { ascending: true });

      if (error) throw error;

      const transformedOrders: ReadyOrder[] = data?.map(order => ({
        id: order.id,
        order_number: order.order_number,
        ready_date: order.ready_date,
        status: order.status,
        created_at: order.created_at,
        total_amount: order.total_amount || 0,
        amount_received: order.amount_received || 0,
        pickup_date: order.pickup_date,
        delivery_date: order.delivery_date,
        payment_method: order.payment_method,
        payment_timing: order.payment_timing,
        notes: order.notes,
        employee_notes: order.employee_notes,
        pictures_urls: order.pictures_urls,
        qr_code_token: order.qr_code_token,
        items: Array.isArray(order.items) ? order.items : [],
        customer: order.customer ? {
          id: order.customer.id,
          first_name: order.customer.first_name,
          last_name: order.customer.last_name,
          phone_number: order.customer.phone_number,
          email: order.customer.email
        } : null
      })) || [];

      setReadyOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching ready orders:', error);
      toast({
        title: "Error",
        description: "Failed to load ready orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, statusSelection: StatusSelection) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: statusSelection.primaryStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      // Refetch orders to reflect the update
      await fetchReadyOrders();

      toast({
        title: "Status Updated",
        description: "Order status has been updated successfully",
      });
    } catch (error: any) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (profile?.company_id) {
      fetchReadyOrders();
    }
  }, [profile]);

  return {
    orders: readyOrders,
    loading,
    updateOrderStatus,
    refetch: fetchReadyOrders
  };
};
