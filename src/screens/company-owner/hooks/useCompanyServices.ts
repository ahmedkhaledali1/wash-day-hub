
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useCompanyServices = () => {
  const [services, setServices] = useState<any[]>([]);
  const [serviceItems, setServiceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      // Fetch services
      const { data: servicesData } = await supabase
        .from('company_services')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('display_order', { ascending: true });

      // Fetch service items
      const { data: itemsData } = await supabase
        .from('company_service_items')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('display_order', { ascending: true });

      setServices(servicesData || []);
      setServiceItems(itemsData || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    services,
    serviceItems,
    loading,
    refreshData
  };
};
