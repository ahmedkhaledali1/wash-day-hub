
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';
import CustomerStats from './components/CustomerStats';
import CustomerFilters from './components/CustomerFilters';
import CustomerTable from './components/CustomerTable';
import CustomerProfile from './components/CustomerProfile';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface CustomerManagementProps {
  onBack: () => void;
}

export interface CustomerFilters {
  search: string;
  status: 'all' | 'active' | 'inactive';
  dateRange: 'all' | '30days' | '90days' | '1year';
}

const CustomerManagement = ({ onBack }: CustomerManagementProps) => {
  const { profile } = useAuth();
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Profile[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CustomerFilters>({
    search: '',
    status: 'all',
    dateRange: 'all'
  });

  useEffect(() => {
    if (profile?.company_id) {
      fetchCompanyCustomers();
    }
  }, [profile]);

  useEffect(() => {
    applyFilters();
  }, [customers, filters]);

  const fetchCompanyCustomers = async () => {
    if (!profile?.company_id) return;

    try {
      console.log('Fetching customers for company:', profile.company_id);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('company_id', profile.company_id)
        .eq('role', 'customer')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching company customers:', error);
        throw error;
      }

      console.log('Company customers fetched:', data);
      setCustomers(data || []);
    } catch (error: any) {
      console.error('Error fetching company customers:', error);
      toast({
        title: "Error",
        description: "Failed to load company customers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...customers];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(customer => 
        customer.first_name?.toLowerCase().includes(searchLower) ||
        customer.last_name?.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower) ||
        customer.phone?.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(customer => 
        filters.status === 'active' ? customer.is_active : !customer.is_active
      );
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const cutoffDate = new Date();
      
      switch (filters.dateRange) {
        case '30days':
          cutoffDate.setDate(now.getDate() - 30);
          break;
        case '90days':
          cutoffDate.setDate(now.getDate() - 90);
          break;
        case '1year':
          cutoffDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      
      filtered = filtered.filter(customer => 
        new Date(customer.created_at) >= cutoffDate
      );
    }

    setFilteredCustomers(filtered);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
          <span className="ml-2">Loading customers...</span>
        </div>
      </div>
    );
  }

  if (selectedCustomer) {
    return (
      <CustomerProfile
        customer={selectedCustomer}
        onBack={() => setSelectedCustomer(null)}
      />
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customer Management</h1>
        <p className="text-gray-600">View and manage all customers who have used your services</p>
      </div>

      <CustomerStats customers={customers} />
      
      <CustomerFilters
        filters={filters}
        onFiltersChange={setFilters}
      />
      
      <CustomerTable
        customers={filteredCustomers}
        onCustomerClick={setSelectedCustomer}
      />
    </div>
  );
};

export default CustomerManagement;
