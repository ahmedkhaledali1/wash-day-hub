
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface CompletedOrder {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  ready_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  amount_received: number | null;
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
}

export const useCompletedOrders = () => {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<CompletedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCompletedOrders = async () => {
    if (!profile?.company_id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customer:profiles!orders_customer_id_fkey(id, first_name, last_name, phone_number, email)
        `)
        .eq('company_id', profile.company_id)
        .in('status', ['Ready', 'ready', 'completed', 'delivered', 'picked_up', 'customer_received', 'Customer Received', 'Completed', 'Delivered', 'Picked Up', 'cancelled', 'canceled', 'Cancelled', 'Canceled'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedOrders: CompletedOrder[] = data?.map(order => ({
        id: order.id,
        order_number: order.order_number,
        items: Array.isArray(order.items) ? order.items : [],
        total_amount: order.total_amount || 0,
        status: order.status,
        created_at: order.created_at,
        pickup_date: order.pickup_date,
        delivery_date: order.delivery_date,
        ready_date: order.ready_date,
        payment_method: order.payment_method,
        payment_timing: order.payment_timing,
        amount_received: order.amount_received,
        notes: order.notes,
        employee_notes: order.employee_notes,
        pictures_urls: order.pictures_urls,
        qr_code_token: order.qr_code_token,
        customer: order.customer ? {
          id: order.customer.id,
          first_name: order.customer.first_name,
          last_name: order.customer.last_name,
          phone_number: order.customer.phone_number,
          email: order.customer.email
        } : null
      })) || [];

      setOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching completed orders:', error);
      toast({
        title: "Error",
        description: "Failed to load completed orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter orders based on search term
  const filteredOrders = orders.filter(order => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const orderNumberMatch = order.order_number.toLowerCase().includes(searchLower);
    const customerMatch = order.customer ? 
      `${order.customer.first_name} ${order.customer.last_name}`.toLowerCase().includes(searchLower) : false;
    
    return orderNumberMatch || customerMatch;
  });

  // Separate orders into ready, completed, and cancelled
  // Ready for pickup: only orders with 'ready' status (both cases)
  const readyOrders = filteredOrders.filter(order => order.status === 'ready' || order.status === 'Ready');
  
  // Completed: orders with 'customer_received' and other completed statuses, but NOT 'ready' or cancelled
  const completedOrders = filteredOrders.filter(order => 
    ['completed', 'delivered', 'picked_up', 'customer_received', 'Customer Received', 'Completed', 'Delivered', 'Picked Up'].includes(order.status)
  );

  // Cancelled: orders with 'cancelled' status (both cases)
  const cancelledOrders = filteredOrders.filter(order => 
    ['cancelled', 'canceled', 'Cancelled', 'Canceled'].includes(order.status)
  );

  useEffect(() => {
    fetchCompletedOrders();
  }, [profile?.company_id]);

  // Set up real-time updates
  useEffect(() => {
    if (!profile?.company_id) return;

    const channel = supabase
      .channel('completed-orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `company_id=eq.${profile.company_id}`
        },
        (payload) => {
          console.log('Order updated:', payload);
          fetchCompletedOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.company_id]);

  return {
    orders: filteredOrders,
    readyOrders,
    completedOrders,
    cancelledOrders,
    loading,
    searchTerm,
    setSearchTerm,
    refetch: fetchCompletedOrders
  };
};
