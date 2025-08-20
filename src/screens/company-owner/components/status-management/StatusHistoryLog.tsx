
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { Clock, User, ArrowRight } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { format, formatDistanceToNow } from 'date-fns';

type StatusHistory = Database['public']['Tables']['order_status_history']['Row'] & {
  changed_by_profile?: {
    first_name: string;
    last_name: string;
  };
  order?: {
    order_number: string;
  };
};

interface StatusHistoryLogProps {
  companyId: string;
}

const StatusHistoryLog: React.FC<StatusHistoryLogProps> = ({ companyId }) => {
  const [statusHistory, setStatusHistory] = useState<StatusHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (companyId) {
      fetchStatusHistory();
    }
  }, [companyId]);

  const fetchStatusHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('order_status_history')
        .select(`
          *,
          changed_by_profile:profiles!order_status_history_changed_by_fkey(first_name, last_name),
          order:orders!order_status_history_order_id_fkey(order_number)
        `)
        .order('changed_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Filter by company through orders
      const companyHistory = data?.filter(item => 
        item.order && 
        item.changed_by_profile
      ) || [];

      setStatusHistory(companyHistory);
    } catch (error: any) {
      console.error('Error fetching status history:', error);
      toast({
        title: "Error",
        description: "Failed to load status history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    const normalizedStatus = status.toLowerCase().replace('_', ' ');
    
    switch (normalizedStatus) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in progress': return 'bg-blue-100 text-blue-800';
      case 'ready for pickup': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'returned': return 'bg-purple-100 text-purple-800';
      case 'payment pending': return 'bg-orange-100 text-orange-800';
      case 'on hold': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatusName = (status: string) => {
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            <span className="ml-2">Loading status history...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Status Change History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {statusHistory.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No status changes recorded yet.</p>
        ) : (
          <div className="space-y-4">
            {statusHistory.map((item) => (
              <div key={item.id} className="border-l-2 border-gray-200 pl-4 pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className="text-xs">
                        Order #{item.order?.order_number}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {item.changed_at && formatDistanceToNow(new Date(item.changed_at), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-2">
                      {item.previous_status && (
                        <>
                          <Badge className={getStatusBadgeColor(item.previous_status)} variant="outline">
                            {formatStatusName(item.previous_status)}
                          </Badge>
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                        </>
                      )}
                      <Badge className={getStatusBadgeColor(item.new_status)} variant="outline">
                        {formatStatusName(item.new_status)}
                      </Badge>
                    </div>

                    {(item.previous_sub_status || item.new_sub_status) && (
                      <div className="flex items-center space-x-2 mb-2 text-sm">
                        <span className="text-gray-500">Sub-status:</span>
                        {item.previous_sub_status && (
                          <>
                            <Badge variant="outline" className="text-xs">
                              {formatStatusName(item.previous_sub_status)}
                            </Badge>
                            <ArrowRight className="h-3 w-3 text-gray-400" />
                          </>
                        )}
                        {item.new_sub_status && (
                          <Badge variant="outline" className="text-xs">
                            {formatStatusName(item.new_sub_status)}
                          </Badge>
                        )}
                      </div>
                    )}

                    {item.notes && (
                      <p className="text-sm text-gray-600 mt-2 italic">
                        "{item.notes}"
                      </p>
                    )}

                    <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
                      <User className="h-3 w-3" />
                      <span>
                        Changed by {item.changed_by_profile?.first_name} {item.changed_by_profile?.last_name}
                      </span>
                      <span>•</span>
                      <span>
                        {item.changed_at && format(new Date(item.changed_at), 'MMM d, yyyy at h:mm a')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StatusHistoryLog;
