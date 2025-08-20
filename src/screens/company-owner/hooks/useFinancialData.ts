
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DateRange } from '../FinancialManagement';

export const useFinancialData = (dateRange: DateRange) => {
  return useQuery({
    queryKey: ['financial-data', dateRange.from, dateRange.to],
    queryFn: async () => {
      console.log('Fetching financial data for range:', dateRange);
      
      // Get current user's company
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) throw new Error('No company associated');

      // Fetch orders with customer info for the date range
      const { data: orders, error } = await supabase
        .from('orders')
        .select(`
          *,
          customer:profiles!orders_customer_id_fkey(first_name, last_name, email)
        `)
        .eq('company_id', profile.company_id)
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        throw error;
      }

      console.log('Fetched orders:', orders);

      // Process financial data
      const billedOrders = orders || [];
      const paidOrders = billedOrders.filter(order => (order.amount_received || 0) > 0);
      const outstandingOrders = billedOrders.filter(order => {
        const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
        const received = order.amount_received || 0;
        return totalDue > received;
      });

      // Calculate totals
      const totalBilled = billedOrders.reduce((sum, order) => 
        sum + (order.total_amount || 0) + (order.adjustment_amount || 0), 0
      );
      
      const totalCashReceived = billedOrders.reduce((sum, order) => 
        sum + (order.amount_received || 0), 0
      );
      
      const totalOutstanding = outstandingOrders.reduce((sum, order) => {
        const totalDue = (order.total_amount || 0) + (order.adjustment_amount || 0);
        const received = order.amount_received || 0;
        return sum + (totalDue - received);
      }, 0);

      const result = {
        billedOrders,
        paidOrders,
        outstandingOrders,
        totalBilled,
        totalCashReceived,
        totalOutstanding,
        billingCount: billedOrders.length,
        paymentsCount: paidOrders.length,
        outstandingCount: outstandingOrders.length
      };

      console.log('Financial data result:', result);
      return result;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
