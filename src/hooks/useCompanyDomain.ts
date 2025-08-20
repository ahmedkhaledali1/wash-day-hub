
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface Company {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  domain_identifier?: string;
}

export const useCompanyDomain = () => {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const detectCompanyFromDomain = async () => {
      try {
        setLoading(true);
        
        // Check if we're on a QR route - if so, extract token and get company from order
        const isQRRoute = location.pathname.startsWith('/qr/');
        if (isQRRoute) {
          const token = location.pathname.split('/qr/')[1];
          if (token) {
            console.log('QR route detected, fetching company from order token:', token);
            
            // Get order and company information from QR token
            const { data, error } = await supabase.functions.invoke('get-order-by-qr', {
              body: { token }
            });

            if (error) {
              console.error('Error fetching order by QR:', error);
              setError('Failed to fetch order information');
            } else if (data.error) {
              console.error('Order fetch error:', data.error);
              setError(data.error);
            } else if (data.order && data.order.company) {
              console.log('Found company from QR order:', data.order.company);
              setCompany(data.order.company);
            } else {
              setError('No company found for this order');
            }
            setLoading(false);
            return;
          }
        }

        // Regular domain-based detection for non-QR routes
        const hostname = window.location.hostname;
        
        // Extract subdomain or domain identifier
        let domainIdentifier: string | null = null;
        
        if (hostname.includes('.')) {
          // Check if it's a subdomain (e.g., companyname.yourapp.com)
          const parts = hostname.split('.');
          if (parts.length > 2) {
            domainIdentifier = parts[0]; // First part is the subdomain
          }
        }
        
        // If no subdomain, check for custom domain
        if (!domainIdentifier) {
          // For custom domains, we'll use the full hostname
          domainIdentifier = hostname;
        }
        
        console.log('Detected domain identifier:', domainIdentifier);
        
        if (domainIdentifier && domainIdentifier !== 'localhost' && domainIdentifier !== '127.0.0.1') {
          // Look up company by domain identifier
          const { data: companyData, error: companyError } = await supabase
            .from('companies')
            .select('id, name, email, phone, address, domain_identifier')
            .eq('domain_identifier', domainIdentifier)
            .maybeSingle();
          
          if (companyError) {
            console.error('Error fetching company by domain:', companyError);
            setError('Failed to lookup company for this domain');
          } else if (!companyData) {
            console.log('No company found for domain:', domainIdentifier);
            // For QR routes, don't set error - company will be determined from order
            if (!isQRRoute) {
              setError('No company found for this domain');
            }
          } else {
            console.log('Found company for domain:', companyData);
            setCompany(companyData);
          }
        } else {
          // For localhost or development, allow access without domain restriction
          console.log('Development mode: no domain restriction');
        }
      } catch (error) {
        console.error('Error detecting company domain:', error);
        setError('Failed to detect company domain');
      } finally {
        setLoading(false);
      }
    };

    detectCompanyFromDomain();
  }, [location.pathname]);

  return { company, loading, error };
};
