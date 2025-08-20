
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Database, Loader2, Clock } from 'lucide-react';
import { seedServiceData } from '../utils/seedServiceData';
import { supabase } from '@/integrations/supabase/client';

interface ServiceDataSeederProps {
  onSeedComplete: () => void;
}

export const ServiceDataSeeder: React.FC<ServiceDataSeederProps> = ({
  onSeedComplete
}) => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [lastSeeded, setLastSeeded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSeedHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      const { data: seedHistory } = await supabase
        .from('company_seed_history')
        .select('last_seeded_at')
        .eq('company_id', profile.company_id)
        .single();

      if (seedHistory?.last_seeded_at) {
        setLastSeeded(new Date(seedHistory.last_seeded_at).toLocaleDateString());
      }
    } catch (error) {
      console.error('Error fetching seed history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeedHistory();
  }, []);

  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      await seedServiceData();
      onSeedComplete();
      await fetchSeedHistory(); // Refresh the last seeded date
      alert('Sample service data has been successfully loaded! All missing services and items have been added.');
    } catch (error) {
      console.error('Error seeding data:', error);
      alert('Error loading sample data. Please check the console for details and try again.');
    } finally {
      setIsSeeding(false);
    }
  };

  if (loading) {
    return (
      <Button variant="outline" disabled>
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        Loading...
      </Button>
    );
  }

  return (
    <div className="flex flex-col items-end space-y-2">
      <Button
        variant="outline"
        onClick={handleSeedData}
        disabled={isSeeding}
      >
        {isSeeding ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Database className="h-4 w-4 mr-2" />
        )}
        {isSeeding ? 'Loading...' : 'Seed Sample Data'}
      </Button>
      {lastSeeded && (
        <div className="flex items-center text-xs text-gray-500">
          <Clock className="h-3 w-3 mr-1" />
          Last seeded: {lastSeeded}
        </div>
      )}
    </div>
  );
};
