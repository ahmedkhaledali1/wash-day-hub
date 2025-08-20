import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Building2, Calendar, DollarSign, AlertCircle, CheckCircle, TrendingUp, Plus, Eye, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import SubscriptionDetailsModal from './components/SubscriptionDetailsModal';
import SubscriptionStatusEditor from './components/SubscriptionStatusEditor';
import AdvancedSubscriptionFilters from './components/AdvancedSubscriptionFilters';

interface SubscriptionManagementProps {
  onBack: () => void;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
}

interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  billing_period: string;
  amount_paid: number;
  start_date: string;
  end_date: string;
  company: { name: string };
  plan: SubscriptionPlan;
}

interface UpgradeRequest {
  id: string;
  company_id: string;
  status: string;
  requested_plan_id: string;
  requested_billing_period: string;
  request_reason?: string;
  admin_notes?: string;
  requested_at: string;
  company: { name: string };
  requested_plan: SubscriptionPlan;
}

interface FilterState {
  searchTerm: string;
  statusFilter: string;
  planFilter: string;
  billingFilter: string;
  expirationFilter: string;
  startDateFrom: string;
  startDateTo: string;
  endDateFrom: string;
  endDateTo: string;
}

const SubscriptionManagement = ({ onBack }: SubscriptionManagementProps) => {
  const [subscriptions, setSubscriptions] = useState<CompanySubscription[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('subscriptions');
  
  // Dialog states
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<CompanySubscription | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentPeriod, setPaymentPeriod] = useState('monthly');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: '',
    statusFilter: 'all',
    planFilter: 'all',
    billingFilter: 'all',
    expirationFilter: 'all',
    startDateFrom: '',
    startDateTo: '',
    endDateFrom: '',
    endDateTo: ''
  });
  
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch subscriptions
      const { data: subscriptionsData, error: subError } = await supabase
        .from('company_subscriptions')
        .select(`
          *,
          company:companies(name),
          plan:subscription_plans(*)
        `)
        .order('created_at', { ascending: false });

      if (subError) {
        console.error('Error fetching subscriptions:', subError);
        throw subError;
      }

      if (subscriptionsData) {
        setSubscriptions(subscriptionsData.map(sub => ({
          ...sub,
          plan: {
            ...sub.plan,
            features: Array.isArray(sub.plan.features) ? sub.plan.features as string[] : []
          }
        })));
      }

      // Fetch plans
      const { data: plansData } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('display_order');

      if (plansData) {
        setPlans(plansData.map(plan => ({
          ...plan,
          features: Array.isArray(plan.features) ? plan.features as string[] : []
        })));
      }

      // Fetch upgrade requests
      const { data: upgradeRequestsData } = await supabase
        .from('subscription_upgrade_requests')
        .select(`
          *,
          company:companies(name),
          requested_plan:subscription_plans!subscription_upgrade_requests_requested_plan_id_fkey(*)
        `)
        .order('requested_at', { ascending: false });

      if (upgradeRequestsData) {
        setUpgradeRequests(upgradeRequestsData.map(request => ({
          ...request,
          requested_plan: {
            ...request.requested_plan,
            features: Array.isArray(request.requested_plan.features) 
              ? request.requested_plan.features as string[]
              : []
          }
        })));
      }

      // Fetch payment history
      const { data: paymentsData } = await supabase
        .from('subscription_payments')
        .select('*')
        .order('payment_date', { ascending: false });

      if (paymentsData) {
        setPaymentHistory(paymentsData);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedSubscription || !paymentAmount) return;

    try {
      const amount = parseFloat(paymentAmount);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      // Calculate new end date based on payment period
      const currentEndDate = new Date(selectedSubscription.end_date);
      const newEndDate = new Date(currentEndDate);
      
      if (paymentPeriod === 'monthly') {
        newEndDate.setMonth(newEndDate.getMonth() + 1);
      } else {
        newEndDate.setFullYear(newEndDate.getFullYear() + 1);
      }

      // Record payment
      const { error: paymentError } = await supabase
        .from('subscription_payments')
        .insert({
          subscription_id: selectedSubscription.id,
          company_id: selectedSubscription.company_id,
          amount,
          billing_period: paymentPeriod,
          payment_method: 'cash',
          notes: paymentNotes,
          recorded_by: user.id
        });

      if (paymentError) throw paymentError;

      // Update subscription end date and status
      const { error: updateError } = await supabase
        .from('company_subscriptions')
        .update({
          end_date: newEndDate.toISOString(),
          status: 'active',
          amount_paid: amount,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedSubscription.id);

      if (updateError) throw updateError;

      toast({
        title: "Payment Recorded",
        description: `Payment of $${amount} has been recorded successfully`,
      });

      setPaymentDialogOpen(false);
      setPaymentAmount('');
      setPaymentNotes('');
      fetchData();

    } catch (error) {
      console.error('Error recording payment:', error);
      toast({
        title: "Error",
        description: "Failed to record payment",
        variant: "destructive"  
      });
    }
  };

  const handleStatusChange = async (subscriptionId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('company_subscriptions')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId);

      if (error) throw error;

      toast({
        title: `Subscription ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
        description: `Subscription status has been updated to ${newStatus}`,
      });

      fetchData();

    } catch (error) {
      console.error(`Error updating subscription status:`, error);
      toast({
        title: "Error",
        description: `Failed to update subscription status`,
        variant: "destructive"
      });
    }
  };

  const handleUpgradeRequest = async (requestId: string, action: 'approved' | 'rejected', adminNotes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { error } = await supabase
        .from('subscription_upgrade_requests')
        .update({
          status: action,
          admin_notes: adminNotes,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: `Request ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        description: `Upgrade request has been ${action}`,
      });

      fetchData();

    } catch (error) {
      console.error(`Error ${action} upgrade request:`, error);
      toast({
        title: "Error",
        description: `Failed to ${action} upgrade request`,
        variant: "destructive"
      });
    }
  };

  const handleViewDetails = async (subscription: CompanySubscription) => {
    setSelectedSubscription(subscription);
    
    // Fetch payment history for this subscription
    const { data: payments } = await supabase
      .from('subscription_payments')
      .select('*')
      .eq('subscription_id', subscription.id)
      .order('payment_date', { ascending: false });
    
    if (payments) {
      setPaymentHistory(payments);
    }
    
    setDetailsModalOpen(true);
  };

  const exportSubscriptions = () => {
    const filteredSubs = getFilteredSubscriptions();
    const csvContent = [
      ['Company', 'Plan', 'Status', 'Billing', 'Amount', 'Started', 'Expires', 'Days Remaining'].join(','),
      ...filteredSubs.map(sub => [
        sub.company.name,
        sub.plan.name,
        sub.status,
        sub.billing_period,
        sub.amount_paid,
        formatDate(sub.start_date),
        formatDate(sub.end_date),
        getDaysUntilExpiration(sub.end_date)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getFilteredSubscriptions = () => {
    return subscriptions.filter(subscription => {
      // Search filter
      if (filters.searchTerm && !subscription.company.name.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
        return false;
      }

      // Status filter
      if (filters.statusFilter !== 'all' && subscription.status !== filters.statusFilter) {
        return false;
      }

      // Plan filter
      if (filters.planFilter !== 'all' && subscription.plan_id !== filters.planFilter) {
        return false;
      }

      // Billing filter
      if (filters.billingFilter !== 'all' && subscription.billing_period !== filters.billingFilter) {
        return false;
      }

      // Expiration filter
      if (filters.expirationFilter !== 'all') {
        const daysUntilExpiration = getDaysUntilExpiration(subscription.end_date);
        switch (filters.expirationFilter) {
          case 'expired':
            if (daysUntilExpiration >= 0) return false;
            break;
          case 'expiring_soon':
            if (daysUntilExpiration < 0 || daysUntilExpiration > 30) return false;
            break;
          case 'expiring_week':
            if (daysUntilExpiration < 0 || daysUntilExpiration > 7) return false;
            break;
          case 'active_long':
            if (daysUntilExpiration < 90) return false;
            break;
        }
      }

      // Date range filters
      if (filters.startDateFrom && new Date(subscription.start_date) < new Date(filters.startDateFrom)) {
        return false;
      }
      if (filters.startDateTo && new Date(subscription.start_date) > new Date(filters.startDateTo)) {
        return false;
      }
      if (filters.endDateFrom && new Date(subscription.end_date) < new Date(filters.endDateFrom)) {
        return false;
      }
      if (filters.endDateTo && new Date(subscription.end_date) > new Date(filters.endDateTo)) {
        return false;
      }

      return true;
    });
  };

  const getDaysUntilExpiration = (endDate: string) => {
    return Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
      case 'expired':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Expired</Badge>;
      case 'suspended':
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" />Suspended</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getExpirationWarning = (endDate: string) => {
    const days = getDaysUntilExpiration(endDate);
    if (days < 0) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    } else if (days <= 7) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    } else if (days <= 30) {
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    }
    return null;
  };

  const filteredSubscriptions = getFilteredSubscriptions();
  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  const totalActiveSubscriptions = subscriptions.filter(s => s.status === 'active').length;
  const totalMonthlyRevenue = subscriptions
    .filter(s => s.status === 'active' && s.billing_period === 'monthly')
    .reduce((sum, s) => sum + s.plan.monthly_price, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Subscription Management</h1>
            <p className="text-gray-600">Manage company subscriptions and billing</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-2xl font-bold">{totalActiveSubscriptions}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(totalMonthlyRevenue)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expired</p>
                <p className="text-2xl font-bold">{subscriptions.filter(s => s.status === 'expired').length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Upgrades</p>
                <p className="text-2xl font-bold">{upgradeRequests.filter(r => r.status === 'pending').length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="upgrade-requests">Upgrade Requests</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions">
          {/* Advanced Filters */}
          <AdvancedSubscriptionFilters
            filters={filters}
            onFiltersChange={setFilters}
            plans={plans}
            onExport={exportSubscriptions}
            totalCount={subscriptions.length}
            filteredCount={filteredSubscriptions.length}
          />

          {/* Subscriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Company Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Billing</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Started</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Days Left</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => {
                      const daysLeft = getDaysUntilExpiration(subscription.end_date);
                      return (
                        <TableRow key={subscription.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-gray-400" />
                              <span className="font-medium">{subscription.company.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{subscription.plan.name}</Badge>
                          </TableCell>
                          <TableCell>
                            <SubscriptionStatusEditor
                              currentStatus={subscription.status}
                              onStatusChange={(newStatus) => handleStatusChange(subscription.id, newStatus)}
                            />
                          </TableCell>
                          <TableCell className="capitalize">{subscription.billing_period}</TableCell>
                          <TableCell>{formatCurrency(subscription.amount_paid)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">{formatDate(subscription.start_date)}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">{formatDate(subscription.end_date)}</span>
                              {getExpirationWarning(subscription.end_date)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`text-sm font-medium ${
                              daysLeft < 0 ? 'text-red-600' : 
                              daysLeft < 30 ? 'text-orange-600' : 'text-green-600'
                            }`}>
                              {daysLeft < 0 ? 'Expired' : `${daysLeft} days`}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewDetails(subscription)}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                Details
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedSubscription(subscription);
                                  setPaymentDialogOpen(true);
                                }}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Payment
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upgrade-requests">
          <Card>
            <CardHeader>
              <CardTitle>Upgrade Requests</CardTitle>
              <CardDescription>Review and manage subscription upgrade requests</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Requested Plan</TableHead>
                    <TableHead>Billing Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Requested Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upgradeRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>{request.company.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{request.requested_plan.name}</Badge>
                      </TableCell>
                      <TableCell className="capitalize">{request.requested_billing_period}</TableCell>
                      <TableCell>
                        <Badge variant={request.status === 'pending' ? 'outline' : 
                          request.status === 'approved' ? 'default' : 'destructive'}>
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(request.requested_at)}</TableCell>
                      <TableCell>
                        {request.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleUpgradeRequest(request.id, 'approved')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleUpgradeRequest(request.id, 'rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Plans</CardTitle>
              <CardDescription>Manage subscription plans and pricing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <Card key={plan.id} className={plan.is_active ? '' : 'opacity-50'}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {plan.name}
                        {plan.is_active && <Badge>Active</Badge>}
                      </CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-2xl font-bold">{formatCurrency(plan.monthly_price)}/month</p>
                        <p className="text-lg text-gray-600">{formatCurrency(plan.annual_price)}/year</p>
                        <ul className="text-sm space-y-1">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Cash Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Company</label>
              <p className="text-sm text-gray-600">{selectedSubscription?.company.name}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium">Payment Amount</label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Billing Period</label>
              <Select value={paymentPeriod} onValueChange={setPaymentPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Notes (Optional)</label>
              <Textarea
                placeholder="Payment notes..."
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRecordPayment} disabled={!paymentAmount}>
                Record Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Subscription Details Modal */}
      <SubscriptionDetailsModal
        subscription={selectedSubscription}
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        paymentHistory={paymentHistory}
      />
    </div>
  );
};

export default SubscriptionManagement;
