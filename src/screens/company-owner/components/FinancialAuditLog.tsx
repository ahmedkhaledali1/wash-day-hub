
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, Receipt, TrendingUp, AlertCircle, Search, Download, User, CreditCard } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { DateRange } from '../FinancialManagement';

interface FinancialAuditEntry {
  id: string;
  action_type: string;
  amount: number | null;
  payment_method: string | null;
  old_values: any;
  new_values: any;
  performed_at: string;
  performed_by: string;
  notes: string | null;
  transaction_reference: string | null;
  related_documents: string[] | null;
  order_id: string | null;
  customer_id: string | null;
  order?: {
    order_number: string;
  };
  customer?: {
    first_name: string;
    last_name: string;
    email: string;
  };
  performer?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

interface FinancialAuditLogProps {
  dateRange: DateRange;
}

const FinancialAuditLog = ({ dateRange }: FinancialAuditLogProps) => {
  const [auditEntries, setAuditEntries] = useState<FinancialAuditEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState<string>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchFinancialAuditLog();
  }, [dateRange]);

  const fetchFinancialAuditLog = async () => {
    try {
      setIsLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      // Use a raw query approach to avoid type issues until types are regenerated
      const { data, error } = await (supabase as any)
        .from('financial_audit_log')
        .select(`
          *,
          order:orders(order_number),
          customer:profiles!financial_audit_log_customer_id_fkey(first_name, last_name, email),
          performer:profiles!financial_audit_log_performed_by_fkey(first_name, last_name, email)
        `)
        .eq('company_id', profile.company_id)
        .gte('performed_at', dateRange.from.toISOString())
        .lte('performed_at', dateRange.to.toISOString())
        .order('performed_at', { ascending: false });

      if (error) {
        console.error('Error fetching financial audit log:', error);
        // If the table doesn't exist yet, show empty state
        if (error.code === '42P01') {
          setAuditEntries([]);
          return;
        }
        throw error;
      }

      setAuditEntries(data || []);
    } catch (error) {
      console.error('Error fetching financial audit log:', error);
      toast({
        title: "Error",
        description: "Failed to load financial audit log",
        variant: "destructive"
      });
      setAuditEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionTypeBadge = (actionType: string) => {
    switch (actionType) {
      case 'payment_updated':
        return <Badge className="bg-green-100 text-green-800"><CreditCard className="h-3 w-3 mr-1" />Payment Updated</Badge>;
      case 'order_amount_adjusted':
        return <Badge className="bg-blue-100 text-blue-800"><TrendingUp className="h-3 w-3 mr-1" />Amount Adjusted</Badge>;
      case 'adjustment_applied':
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertCircle className="h-3 w-3 mr-1" />Adjustment Applied</Badge>;
      case 'payment_received':
        return <Badge className="bg-green-100 text-green-800"><Receipt className="h-3 w-3 mr-1" />Payment Received</Badge>;
      case 'refund_issued':
        return <Badge className="bg-red-100 text-red-800"><DollarSign className="h-3 w-3 mr-1" />Refund Issued</Badge>;
      default:
        return <Badge variant="secondary">{actionType.replace('_', ' ')}</Badge>;
    }
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return 'N/A';
    return `$${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredEntries = auditEntries.filter(entry => {
    const matchesSearch = 
      (entry.notes?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.order?.order_number?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.customer?.first_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.customer?.last_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.customer?.email?.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesActionType = actionTypeFilter === 'all' || entry.action_type === actionTypeFilter;
    const matchesPaymentMethod = paymentMethodFilter === 'all' || entry.payment_method === paymentMethodFilter;

    return matchesSearch && matchesActionType && matchesPaymentMethod;
  });

  const uniqueActionTypes = [...new Set(auditEntries.map(entry => entry.action_type))];
  const uniquePaymentMethods = [...new Set(auditEntries.map(entry => entry.payment_method).filter(Boolean))];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading financial audit log...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Financial Audit Log
        </CardTitle>
        <CardDescription>
          Detailed record of all financial operations and changes for {dateRange.label.toLowerCase()}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by order number, customer, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={actionTypeFilter} onValueChange={setActionTypeFilter}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Action Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              {uniqueActionTypes.map(type => (
                <SelectItem key={type} value={type}>
                  {type.replace('_', ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
            <SelectTrigger className="w-full lg:w-48">
              <SelectValue placeholder="Payment Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              {uniquePaymentMethods.map(method => (
                <SelectItem key={method} value={method || ''}>
                  {method || 'N/A'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Audit Entries */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No financial audit entries found for the selected period and filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getActionTypeBadge(entry.action_type)}
                      <span className="text-sm text-gray-500">{formatDate(entry.performed_at)}</span>
                      {entry.amount && (
                        <Badge variant="outline" className="ml-auto">
                          {formatCurrency(entry.amount)}
                        </Badge>
                      )}
                    </div>
                    
                    <p className="font-medium">{entry.notes}</p>
                    
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                      {entry.order && (
                        <span className="flex items-center gap-1">
                          <Receipt className="h-3 w-3" />
                          Order: {entry.order.order_number}
                        </span>
                      )}
                      {entry.customer && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Customer: {entry.customer.first_name} {entry.customer.last_name}
                        </span>
                      )}
                      {entry.payment_method && (
                        <span className="flex items-center gap-1">
                          <CreditCard className="h-3 w-3" />
                          Method: {entry.payment_method}
                        </span>
                      )}
                      {entry.performer && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          By: {entry.performer.first_name} {entry.performer.last_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Transaction Reference */}
                {entry.transaction_reference && (
                  <div className="bg-gray-50 p-2 rounded text-sm">
                    <strong>Transaction Reference:</strong> {entry.transaction_reference}
                  </div>
                )}

                {/* Related Documents */}
                {entry.related_documents && entry.related_documents.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Download className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {entry.related_documents.length} related document(s)
                    </span>
                  </div>
                )}

                {/* Value Changes */}
                {(entry.old_values || entry.new_values) && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                      View Value Changes
                    </summary>
                    <div className="mt-2 bg-gray-50 p-2 rounded grid grid-cols-1 md:grid-cols-2 gap-4">
                      {entry.old_values && (
                        <div>
                          <strong>Previous Values:</strong>
                          <pre className="whitespace-pre-wrap mt-1">{JSON.stringify(entry.old_values, null, 2)}</pre>
                        </div>
                      )}
                      {entry.new_values && (
                        <div>
                          <strong>New Values:</strong>
                          <pre className="whitespace-pre-wrap mt-1">{JSON.stringify(entry.new_values, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FinancialAuditLog;
