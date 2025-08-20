
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

export const useDashboardAnalytics = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['dashboard-analytics', profile?.company_id],
    queryFn: async () => {
      console.log('Fetching dashboard analytics...');
      
      if (!profile?.company_id) throw new Error('No company ID');

      // Get current date ranges
      const today = new Date();
      const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Fetch orders data
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          customer:profiles!orders_customer_id_fkey(first_name, last_name, email)
        `)
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Fetch customers data
      const { data: customers, error: customersError } = await supabase
        .from('profiles')
        .select('*')
        .eq('company_id', profile.company_id)
        .eq('role', 'customer');

      if (customersError) throw customersError;

      // Fetch employees data
      const { data: employees, error: employeesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('company_id', profile.company_id)
        .eq('role', 'employee')
        .eq('is_active', true);

      if (employeesError) throw employeesError;

      // Calculate analytics
      const allOrders = orders || [];
      const todayOrders = allOrders.filter(o => new Date(o.created_at) >= startOfToday);
      const weekOrders = allOrders.filter(o => new Date(o.created_at) >= startOfWeek);
      const monthOrders = allOrders.filter(o => new Date(o.created_at) >= startOfMonth);
      const recentCustomers = (customers || []).filter(c => new Date(c.created_at) >= thirtyDaysAgo);

      // Revenue calculations
      const todayRevenue = todayOrders.reduce((sum, order) => sum + (order.amount_received || 0), 0);
      const weekRevenue = weekOrders.reduce((sum, order) => sum + (order.amount_received || 0), 0);
      const monthRevenue = monthOrders.reduce((sum, order) => sum + (order.amount_received || 0), 0);

      // Order status distribution
      const statusCounts = allOrders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Active orders (not completed/cancelled)
      const activeOrders = allOrders.filter(o => !['completed', 'cancelled', 'delivered'].includes(o.status));
      
      // Completion rate
      const completedOrders = allOrders.filter(o => ['completed', 'delivered'].includes(o.status));
      const completionRate = allOrders.length > 0 ? (completedOrders.length / allOrders.length) * 100 : 0;

      // Average order value
      const totalRevenue = allOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
      const avgOrderValue = allOrders.length > 0 ? totalRevenue / allOrders.length : 0;

      // Financial metrics
      const totalBilled = allOrders.reduce((sum, order) => 
        sum + (order.total_amount || 0) + (order.adjustment_amount || 0), 0
      );
      const totalReceived = allOrders.reduce((sum, order) => sum + (order.amount_received || 0), 0);
      const totalOutstanding = totalBilled - totalReceived;
      const collectionRate = totalBilled > 0 ? (totalReceived / totalBilled) * 100 : 0;

      // Attention required orders
      const attentionOrders = allOrders.filter(order => {
        const daysSinceCreated = (Date.now() - new Date(order.created_at).getTime()) / (1000 * 60 * 60 * 24);
        return daysSinceCreated > 3 && !['completed', 'cancelled', 'delivered'].includes(order.status);
      });

      // Top customers by order count
      const customerOrderCounts = allOrders.reduce((acc, order) => {
        if (order.customer_id) {
          acc[order.customer_id] = (acc[order.customer_id] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const topCustomers = Object.entries(customerOrderCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([customerId, count]) => ({
          customer: allOrders.find(o => o.customer_id === customerId)?.customer,
          orderCount: count
        }));

      // Service popularity (from order items)
      const servicePopularity = allOrders.reduce((acc, order) => {
        if (order.items && Array.isArray(order.items)) {
          order.items.forEach((item: any) => {
            if (item.name) {
              acc[item.name] = (acc[item.name] || 0) + (item.quantity || 1);
            }
          });
        }
        return acc;
      }, {} as Record<string, number>);

      const topServices = Object.entries(servicePopularity)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

      return {
        // KPIs
        todayRevenue,
        weekRevenue,
        monthRevenue,
        activeOrdersCount: activeOrders.length,
        completionRate,
        avgOrderValue,
        
        // Financial
        totalBilled,
        totalReceived,
        totalOutstanding,
        collectionRate,
        
        // Operational
        statusCounts,
        attentionOrdersCount: attentionOrders.length,
        attentionOrders: attentionOrders.slice(0, 5),
        employeeCount: employees?.length || 0,
        
        // Growth
        totalCustomers: customers?.length || 0,
        newCustomers: recentCustomers.length,
        totalOrders: allOrders.length,
        
        // Recent activity
        recentOrders: allOrders.slice(0, 10),
        topCustomers,
        topServices,
        
        // Raw data for charts
        orders: allOrders,
        customers: customers || [],
        employees: employees || []
      };
    },
    enabled: !!profile?.company_id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
