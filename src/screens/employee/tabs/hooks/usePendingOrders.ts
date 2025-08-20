
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { StatusSelection } from '@/components/ui/status-selector';
import { useToast } from '@/hooks/use-toast';

export const usePendingOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useAuth();
  const { toast } = useToast();

  const fetchOrders = async () => {
    if (!profile?.company_id) {
      console.log('usePendingOrders: No company_id found in profile');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('usePendingOrders: Fetching orders for company:', profile.company_id);
      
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
        .not('status', 'in', '(Customer Received,Cancelled)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('usePendingOrders: Error fetching orders:', error);
        setError(error.message);
        toast({
          title: "Error",
          description: "Failed to fetch pending orders",
          variant: "destructive"
        });
        return;
      }

      console.log('usePendingOrders: Fetched orders:', data?.length || 0, 'orders');
      console.log('usePendingOrders: Order details:', data?.map(o => ({ id: o.id, status: o.status, order_number: o.order_number })));
      setOrders(data || []);
    } catch (error) {
      console.error('usePendingOrders: Error in fetchOrders:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
      toast({
        title: "Error",
        description: "Failed to fetch pending orders",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('usePendingOrders: Profile changed, fetching orders. Company ID:', profile?.company_id);
    fetchOrders();
  }, [profile?.company_id]);

  // Set up real-time subscription for order updates
  useEffect(() => {
    if (!profile?.company_id) {
      console.log('usePendingOrders: No company_id for real-time subscription');
      return;
    }

    console.log('usePendingOrders: Setting up real-time subscription for company:', profile.company_id);
    const channel = supabase
      .channel('pending-orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `company_id=eq.${profile.company_id}`
        },
        (payload) => {
          console.log('usePendingOrders: Real-time update received:', payload);
          // Refetch orders when any order in the company changes
          fetchOrders();
        }
      )
      .subscribe((status) => {
        console.log('usePendingOrders: Subscription status:', status);
      });

    return () => {
      console.log('usePendingOrders: Cleaning up real-time subscription');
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

      // Define completed/cancelled statuses that should be removed from pending orders
      const excludedStatuses = [
        'Customer Received', 'Cancelled'
      ];

      // Update local state - remove orders that are now completed/cancelled
      setOrders(prev => {
        if (excludedStatuses.includes(statusSelection.displayStatus)) {
          // Remove the order from pending list
          return prev.filter(order => order.id !== orderId);
        } else {
          // Update the order status in place
          return prev.map(order => 
            order.id === orderId 
              ? { ...order, status: statusSelection.displayStatus }
              : order
          );
        }
      });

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
