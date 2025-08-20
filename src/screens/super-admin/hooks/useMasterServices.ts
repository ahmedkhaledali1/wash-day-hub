
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useMasterServices = () => {
  const [services, setServices] = useState<any[]>([]);
  const [serviceItems, setServiceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      console.log('useMasterServices - Fetching master data...');

      // Fetch master service categories
      const { data: servicesData, error: servicesError } = await supabase
        .from('master_service_categories')
        .select('*')
        .order('display_order', { ascending: true });

      if (servicesError) {
        console.error('useMasterServices - Services fetch error:', servicesError);
      }

      // Fetch master service items
      const { data: itemsData, error: itemsError } = await supabase
        .from('master_service_items')
        .select('*')
        .order('display_order', { ascending: true });

      if (itemsError) {
        console.error('useMasterServices - Items fetch error:', itemsError);
      }

      console.log('useMasterServices - Fetched services:', servicesData);
      console.log('useMasterServices - Fetched items:', itemsData);

      setServices(servicesData || []);
      setServiceItems(itemsData || []);
    } catch (error) {
      console.error('useMasterServices - Error fetching master services:', error);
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
