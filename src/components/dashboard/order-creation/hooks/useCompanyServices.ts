
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';

export const useCompanyServices = () => {
  const { profile } = useAuth();
  const [services, setServices] = useState<any[]>([]);
  const [serviceItems, setServiceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      if (!profile?.company_id) {
        console.log('useCompanyServices - No company_id found');
        return;
      }

      console.log('useCompanyServices - Fetching data for company:', profile.company_id);

      // Fetch active services for normal operation
      const { data: servicesData, error: servicesError } = await supabase
        .from('company_services')
        .select('*')
        .eq('company_id', profile.company_id)
        .eq('active', true)
        .order('display_order', { ascending: true });

      if (servicesError) {
        console.error('useCompanyServices - Services fetch error:', servicesError);
      }

      // Fetch active service items for normal operation
      const { data: itemsData, error: itemsError } = await supabase
        .from('company_service_items')
        .select('*')
        .eq('company_id', profile.company_id)
        .eq('active', true)
        .order('display_order', { ascending: true });

      if (itemsError) {
        console.error('useCompanyServices - Items fetch error:', itemsError);
      }

      console.log('useCompanyServices - Fetched active services:', servicesData);
      console.log('useCompanyServices - Fetched active items:', itemsData);

      setServices(servicesData || []);
      setServiceItems(itemsData || []);
    } catch (error) {
      console.error('useCompanyServices - Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [profile?.company_id]);

  return {
    services,
    serviceItems,
    loading
  };
};
