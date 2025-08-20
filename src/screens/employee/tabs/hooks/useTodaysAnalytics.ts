
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface TodaysAnalytics {
  totalOrders: number;
  readyForPickup: number;
  inProgress: number;
  completed: number;
}

export const useTodaysAnalytics = () => {
  const { profile } = useAuth();
  const [analytics, setAnalytics] = useState<TodaysAnalytics>({
    totalOrders: 0,
    readyForPickup: 0,
    inProgress: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchTodaysAnalytics = async () => {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

      const { data, error } = await supabase
        .from('orders')
        .select('status')
        .eq('company_id', profile?.company_id)
        .gte('created_at', startOfDay.toISOString())
        .lt('created_at', endOfDay.toISOString());

      if (error) throw error;

      const analytics: TodaysAnalytics = {
        totalOrders: data?.length || 0,
        readyForPickup: data?.filter(order => {
          const status = order.status?.toLowerCase();
          return status === 'ready_for_pickup' || status === 'ready';
        }).length || 0,
        inProgress: data?.filter(order => order.status?.toLowerCase() === 'in_progress').length || 0,
        completed: data?.filter(order => {
          const status = order.status?.toLowerCase();
          return status === 'completed' || status === 'customer_received' || status === 'customer received';
        }).length || 0
      };

      setAnalytics(analytics);
    } catch (error: any) {
      console.error('Error fetching today\'s analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load today's analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.company_id) {
      fetchTodaysAnalytics();
    }
  }, [profile]);

  return {
    analytics,
    loading,
    refetch: fetchTodaysAnalytics
  };
};
