import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { StatusSelection } from '@/components/ui/status-selector';
import { useToast } from '@/hooks/use-toast';

export const useAllOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useAuth();
  const { toast } = useToast();

  const fetchOrders = async () => {
    if (!profile?.company_id) {
      console.log('useAllOrders: No company_id found in profile');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('useAllOrders: Fetching orders for company:', profile.company_id);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customer:profiles!orders_customer_id_fkey(
            id,
            first_name,
            last_name,
            phone_number,
            email
          )
        `)
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false })
        .limit(100000);

      if (error) {
        console.error('useAllOrders: Error fetching orders:', error);
        setError(error.message);
        toast({
          title: "Error",
          description: "Failed to fetch orders",
          variant: "destructive"
        });
        return;
      }

      console.log('useAllOrders: Fetched orders:', data?.length || 0, 'orders');
      console.log('useAllOrders: Latest order numbers:', data?.slice(0, 10).map(o => ({ order_number: o.order_number, status: o.status, created_at: o.created_at })));
      console.log('useAllOrders: Orders 74+ found:', data?.filter(o => {
        const orderNum = parseInt(o.order_number?.split('-')[1] || '0');
        return orderNum >= 74;
      }).map(o => ({ order_number: o.order_number, status: o.status })));
      setOrders(data || []);
    } catch (error) {
      console.error('useAllOrders: Error in fetchOrders:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('useAllOrders: Profile changed, fetching orders. Company ID:', profile?.company_id);
    fetchOrders();
  }, [profile?.company_id]);

  // Set up real-time subscription for order updates
  useEffect(() => {
    if (!profile?.company_id) {
      console.log('useAllOrders: No company_id for real-time subscription');
      return;
    }

    console.log('useAllOrders: Setting up real-time subscription for company:', profile.company_id);
    const channel = supabase
      .channel('all-orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `company_id=eq.${profile.company_id}`
        },
        (payload) => {
          console.log('useAllOrders: Real-time update received:', payload);
          // Refetch orders when any order in the company changes
          fetchOrders();
        }
      )
      .subscribe((status) => {
        console.log('useAllOrders: Subscription status:', status);
      });

    return () => {
      console.log('useAllOrders: Cleaning up real-time subscription');
      supabase.removeChannel(channel);
    };
  }, [profile?.company_id]);

  const updateOrderStatus = async (orderId: string, statusSelection: StatusSelection) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: statusSelection.displayStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      // Update local state
      setOrders(prev => 
        prev.map(order => 
          order.id === orderId 
            ? { ...order, status: statusSelection.displayStatus }
            : order
        )
      );

      toast({
        title: "Status Updated",
        description: `Order status changed to ${statusSelection.displayStatus}`
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive"
      });
    }
  };

  const getItemsDisplay = (items: any[]) => {
    if (!items || !Array.isArray(items)) return 'No items';
    
    return items.map(item => `${item.quantity}x ${item.name}`).join(', ');
  };

  const refetch = () => {
    fetchOrders();
  };

  return {
    orders,
    loading,
    error,
    updateOrderStatus,
    getItemsDisplay,
    refetch
  };
};