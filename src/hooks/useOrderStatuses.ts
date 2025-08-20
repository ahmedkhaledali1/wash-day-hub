
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';

type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];
type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

export const useOrderStatuses = (companyId: string | null) => {
  const [statuses, setStatuses] = useState<OrderStatus[]>([]);
  const [subStatuses, setSubStatuses] = useState<OrderSubStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (companyId) {
      fetchStatuses();
      fetchSubStatuses();
    }
  }, [companyId]);

  const fetchStatuses = async () => {
    if (!companyId) return;

    try {
      const { data, error } = await supabase
        .from('order_statuses')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_visible', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setStatuses(data || []);
    } catch (error: any) {
      console.error('Error fetching statuses:', error);
      toast({
        title: "Error",
        description: "Failed to load order statuses",
        variant: "destructive",
      });
    }
  };

  const fetchSubStatuses = async () => {
    if (!companyId) return;

    try {
      // Fetch sub-statuses and filter by active categories
      const { data: subStatusData, error: subStatusError } = await supabase
        .from('order_sub_statuses')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_visible', true)
        .order('category', { ascending: true })
        .order('display_order', { ascending: true });

      if (subStatusError) throw subStatusError;

      // Get active categories
      const { data: categoryData, error: categoryError } = await supabase
        .from('order_sub_status_categories')
        .select('value')
        .eq('company_id', companyId)
        .eq('is_active', true);

      if (categoryError) {
        console.warn('Could not fetch categories, showing all sub-statuses:', categoryError);
        setSubStatuses(subStatusData || []);
      } else {
        const activeCategories = categoryData?.map(c => c.value) || [];
        const filteredSubStatuses = (subStatusData || []).filter(ss => 
          activeCategories.includes(ss.category)
        );
        setSubStatuses(filteredSubStatuses);
      }
    } catch (error: any) {
      console.error('Error fetching sub-statuses:', error);
      toast({
        title: "Error",
        description: "Failed to load order sub-statuses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    statuses,
    subStatuses,
    loading,
    refetch: () => {
      fetchStatuses();
      fetchSubStatuses();
    }
  };
};
